from flask import Flask, request, jsonify
from flask_cors import CORS
from intent_utils import get_response

app = Flask(__name__)
CORS(app)

@app.route('/chatbot', methods=['POST'])
def chatbot():
    user_input = request.json.get("message", "")
    response = get_response(user_input)
    return jsonify({"response": response})

if __name__ == '__main__':
    app.run(debug=True)
