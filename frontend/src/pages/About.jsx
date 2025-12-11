import React from 'react';

const About = () => {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-10 px-6 md:px-12 mt-14 mb-16 items-center" id="about">
      {/* Left Side: Images */}
      <div className="flex flex-col gap-4">
        <div className="bg-white drop-shadow-md p-2">
          <img
            src="/hostel1.jpg"
            alt="Spacious boys' hostel block"
            className="w-full h-64 object-cover rounded-lg"
          />
        </div>
        <div className="flex gap-4">
          <div className="bg-white drop-shadow-md p-2 w-1/2">
            <img
              src="/hostel2.jpg"
              alt="Girls' hostel common area"
              className="w-full h-40 object-cover rounded-lg"
            />
          </div>
          <div className="bg-white drop-shadow-md p-2 w-1/2">
            <img
              src="/hostel3.jpg"
              alt="Co-ed hostel facilities"
              className="w-full h-40 object-cover rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Right Side: Text */}
      <div className="md:pr-16">
        <h2 className="text-pink-500 text-xl font-bold mb-2">About Us</h2>
        <h3 className="text-4xl font-serif mb-4">YOUR HOME AWAY FROM HOME</h3>
        <p className="text-base font-semibold text-gray-700 mb-6">
          We partner with a variety of well-maintained hostels to provide students with a secure, comfortable, and supportive living environment. Each hostel is equipped with modern amenities such as high-speed Wi-Fi, nutritious dining services, fitness facilities, and round-the-clock security. Our goal is to ensure that every student enjoys a welcoming space that encourages both academic focus and personal well-being.
        </p>
        <a href="/login">
          <button className="bg-pink-500 hover:bg-pink-700 text-white font-bold text-base py-2 px-4 rounded">
            Get Started
          </button>
        </a>
      </div>
    </section>
  );
};

export default About;
