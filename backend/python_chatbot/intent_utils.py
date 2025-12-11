import json
import random
import re
import numpy as np
import mysql.connector
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

# Load sentence transformer
model = SentenceTransformer("all-MiniLM-L6-v2")

# Load intents
with open("intents.json", "r") as file:
    intents = json.load(file)

# Flatten patterns and tags
pattern_tag_map = [(pattern, intent["tag"]) for intent in intents["intents"] for pattern in intent["patterns"]]
patterns = [pt[0] for pt in pattern_tag_map]
tags = [pt[1] for pt in pattern_tag_map]

# Precompute pattern embeddings (for cosine similarity)
pattern_embeddings = model.encode(patterns)

# Train ML classifier (optional, faster and more robust for large input)
X = pattern_embeddings
y = tags
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
clf = LogisticRegression(max_iter=1000)
clf.fit(X_train, y_train)
print("📊 Classifier Performance:\n", classification_report(y_test, clf.predict(X_test)))

# MySQL connection
conn = mysql.connector.connect(
    host="localhost",
    user="root",
    password="root",
    database="hostel_management"
)
cursor = conn.cursor(dictionary=True)

# ----------- INTENT DETECTION METHODS ------------ #

def get_best_intent_combined(user_input):
    """Cosine similarity matching (fast due to pre-encoded patterns)"""
    user_embedding = model.encode(user_input)
    similarities = cosine_similarity([user_embedding], pattern_embeddings)[0]
    best_index = np.argmax(similarities)
    best_tag = pattern_tag_map[best_index][1]
    best_score = similarities[best_index]
    return best_tag, best_score

def get_intent_ml(user_input):
    """ML classifier prediction"""
    embedding = model.encode([user_input])
    return clf.predict(embedding)[0]

# ----------- ENTITY EXTRACTION ------------ #

def extract_entities(user_input):
    user_input = user_input.lower()
    entities = {
        "hostel_type": None,
        "room_type": None,
        "max_fee": None
    }

    if "boys" in user_input:
        entities["hostel_type"] = "boys"
    elif "girls" in user_input:
        entities["hostel_type"] = "girls"

    if "single" in user_input:
        entities["room_type"] = "single"
    elif "double" in user_input:
        entities["room_type"] = "double"

    match = re.search(r"(under|below|less than)\s*₹?\s*(\d+)", user_input)
    if match:
        entities["max_fee"] = int(match.group(2))

    return entities

# ----------- DATABASE RESPONSES ------------ #

def fetch_hostel_info(filters, fields=None):
    # Default fields if none are specified
    field_map = {
        "name": "name",
        "type": "type",
        "address": "address",
        "warden": "warden_name",
        "contact": "contact_number"
    }

    if not fields:
        fields = list(field_map.keys())

    selected_columns = [field_map[f] for f in fields]
    query = f"SELECT {', '.join(selected_columns)} FROM hostels"
    conditions = []
    values = []

    if filters["hostel_type"]:
        conditions.append("type = %s")
        values.append(filters["hostel_type"])

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    cursor.execute(query, values)
    results = cursor.fetchall()

    if not results:
        return "❌ No hostels found matching your request."

    response = "🏢 **Hostel Information:**\n" + "──────────────────────────────\n"
    for h in results:
       if "name" in fields:
        response += f"📛 **Name:** {h['name']}\n"
       if "type" in fields:
        response += f"🏷️ **Type:** {h['type'].capitalize()}\n"
       if "address" in fields:
        response += f"📍 **Address:** {h['address']}\n"
       if "warden" in fields:
        response += f"👨‍🏫 **Warden:** {h['warden_name']}\n"
       if "contact" in fields:
        response += f"📞 **Contact:** {h['contact_number']}\n"
        response += "──────────────────────────────\n"
    return response



def fetch_room_info(filters, fields=None):
    field_map = {
        "number": "rooms.room_number",
        "type": "rooms.room_type",
        "status": "rooms.status",
        "fee": "rooms.fee_per_month",
        "hostel_name": "hostels.name"
    }

    # Always include hostel name
    if fields is None:
        selected = list(field_map.values())
    else:
        selected = [field_map["hostel_name"]] + [field_map[f] for f in fields]

    # Alias hostel name to avoid confusion in the result dict
    query = f"""
        SELECT hostels.name AS hostel_name, {', '.join([f for f in selected if "hostels.name" not in f])}
        FROM rooms
        JOIN hostels ON rooms.hostel_id = hostels.id
        WHERE rooms.status = 'available'
    """
    conditions = []
    values = []

    if filters["room_type"]:
        conditions.append("rooms.room_type = %s")
        values.append(filters["room_type"])
    if filters["max_fee"]:
        conditions.append("rooms.fee_per_month <= %s")
        values.append(filters["max_fee"])

    if conditions:
        query += " AND " + " AND ".join(conditions)

    cursor.execute(query, values)
    results = cursor.fetchall()

    if not results:
        return "❌ No rooms available matching your preferences."

    # Begin response
    response = "🛏️ **Available Rooms:**\n" + "──────────────────────────────\n"
    for r in results:
        response += f"🏠 **Hostel:** {r['hostel_name']}\n"

        # Iterate over selected fields (excluding hostel_name)
        for f in fields or ["number", "type", "status", "fee"]:
            col = field_map[f].split('.')[-1]
            label = f.replace('_', ' ').capitalize()

            # Emojis for better readability
            emoji = {
                "number": "🔢",
                "type": "🛏️",
                "status": "📊",
                "fee": "💰"
            }.get(f, "🔹")

            val = r.get(col)
            if f == "fee":
                val = f"₹{val}"
            response += f"{emoji} **{label}:** {val}\n"

        response += "──────────────────────────────\n"

    return response



# ----------- MAIN CHATBOT FUNCTION ------------ #

def get_response(user_input):
    user_input_lower = user_input.lower()
    filters = extract_entities(user_input)

    # Define hostel and room-related keywords
    hostel_keywords = {
        "name": ["hostels name", "name"],
        "type": ["hostels type", "type"],
        "address": ["address", "location"],
        "warden": ["warden", "warden name"],
        "contact": ["contact", "phone", "number"]
    }

    room_keywords = {
        "number": ["room number", "number"],
        "type": ["room type", "type"],
        "status": ["status", "availability"],
        "fee": ["fee", "price", "cost", "rent"]
    }

    # Detect what hostel info is asked
    hostel_fields = []
    for key, words in hostel_keywords.items():
        if any(w in user_input_lower for w in words):
            hostel_fields.append(key)

    # Detect what room info is asked
    room_fields = []
    for key, words in room_keywords.items():
        if any(w in user_input_lower for w in words):
            room_fields.append(key)

    # Full info if nothing specific requested
    full_hostel_info = "hostels" in user_input_lower and not hostel_fields
    full_room_info = "rooms" in user_input_lower and not room_fields

    response_parts = []

    # Hostels
    if full_hostel_info or hostel_fields:
        response_parts.append(fetch_hostel_info(filters, fields=hostel_fields if hostel_fields else None))

    # Rooms
    if full_room_info or room_fields:
        response_parts.append(fetch_room_info(filters, fields=room_fields if room_fields else None))

    if response_parts:
        return "\n\n".join(response_parts)

    # Fallback to intent detection
    intent, score = get_best_intent_combined(user_input)
    print(f"Hybrid Match ➜ Intent: {intent}, Score: {score:.2f}")

    if score >= 0.75:
        if intent == "hostel_info":
            return fetch_hostel_info(filters)
        elif intent == "room_info":
            return fetch_room_info(filters)
        else:
            for item in intents["intents"]:
                if item["tag"] == intent:
                    return random.choice(item["responses"])
    else:
        intent_ml = get_intent_ml(user_input)
        print(f"ML Prediction ➜ Intent: {intent_ml}")
        for item in intents["intents"]:
            if item["tag"] == intent_ml:
                return random.choice(item["responses"])

        return "🤖 Sorry, I didn't quite get that. Could you try again?"
