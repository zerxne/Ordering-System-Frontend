"use client";

import { useEffect, useState } from "react";
import Navbar from "./Navbar";

export default function NavbarWrapper() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch("http://140.113.62.166:3001/users")
      .then((res) => res.json())
      .then((users) => {
        if (users.length > 0) setUser(users[3]);
        console.log("Fetched user:", users[3]);
      })
      .catch(() => setUser(null));
  }, []);

  return <Navbar user={user} />;
}