import { useState } from "react";
import styles from "./HomePage.module.css";
import   "./HomePage.css";

function HomePage() {
  const [menuOpen, setMenuOpen] = useState(open);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return (
    <>
  
    </>
  );
}

export default HomePage;
