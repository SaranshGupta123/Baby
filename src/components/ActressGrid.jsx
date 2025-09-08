import React, { useState } from "react"; // Import useState
import ActressCard from "./ActressCard";
import { actresses } from "../data/actressData";
import "../styles/ActressStyle.css";

const ActressGrid = () => {
  const [searchTerm, setSearchTerm] = useState(""); // New state for search term

  // Filter actresses based on search term
  const filteredActresses = actresses.filter((actress) =>
    actress.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <h1 className="title">🌸 Glamorous Actresses 🌸</h1>

      {/* Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search actress by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        {/* You could add a dedicated search button here if you don't want real-time filtering,
            but onChange provides a more dynamic experience.
        <button className="search-button">Search</button> */}
      </div>

      <div className="grid">
        {filteredActresses.length > 0 ? (
          filteredActresses.map((actress, index) => (
            <ActressCard key={index} {...actress} />
          ))
        ) : (
          <p className="no-results">No actresses found matching your search.</p>
        )}
      </div>
    </div>
  );
};

export default ActressGrid;