import "./App.css";
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

const emptyChat = [
  {
    text: "👋 Hello! I'm Nyvora AI. Ask me anything!",
    type: "ai",
  },
];

function App() {
  const [message, setMessage] = useState("");
  const [typing, setTyping] = useState(false);

  const [chats, setChats] = useState(emptyChat);
  const [savedChats, setSavedChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);

  // Member authentication
  const [logoClicks, setLogoClicks] = useState(0);
  const [showMemberLogin, setShowMemberLogin] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const [memberEmail, setMemberEmail] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);

  const [member, setMember] = useState(null);

  // Member portal section
  const [portalSection, setPortalSection] = useState("home");

  // Load saved chats
  useEffect(() => {
    try {
      const saved = localStorage.getItem("nyvoraSavedChats");
      const current = localStorage.getItem("nyvoraCurrentChat");

      if (saved) {
        setSavedChats(JSON.parse(saved));
      }

      if (current) {
        const data = JSON.parse(current);

        if (Array.isArray(data) && data.length > 0) {
          setChats(data);
        }
      }
    } catch (error) {
      console.error("Loading error:", error);
    }
  }, []);

  // Save chats
  useEffect(() => {
    localStorage.setItem(
      "nyvoraSavedChats",
      JSON.stringify(savedChats)
    );

    localStorage.setItem(
      "nyvoraCurrentChat",
      JSON.stringify(chats)
    );
  }, [savedChats, chats]);

  // Check Supabase session
  useEffect(() => {
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        setMember(session.user);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setMember(session?.user ?? null);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // 3-click hidden member entrance
  function handleLogoClick() {
    setLogoClicks((prev) => {
      const newCount = prev + 1;

      if (newCount >= 3) {
        setAuthMode("login");
        setShowMemberLogin(true);
        return 0;
      }

      return newCount;
    });
  }

  // Send AI message
  async function sendMessage() {
    if (message.trim() === "" || typing) return;

    const userMessage = message.trim();

    setChats((prev) => [
      ...prev,
      {
        text: userMessage,
        type: "user",
      },
    ]);

    setMessage("");
    setTyping(true);

    try {
      const response = await fetch(
        "https://nyvora-ai.onrender.com/api/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: userMessage,
            history: chats,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Server Error");
      }

      const data = await response.json();

      setChats((prev) => [
        ...prev,
        {
          text:
            data.reply ||
            data.message ||
            "🤖 No response received",
          type: "ai",
        },
      ]);
    } catch (error) {
      console.log("Backend Error:", error);

      setChats((prev) => [
        ...prev,
        {
          text:
            "⚠️ Backend connection failed: " +
            error.message,
          type: "ai",
        },
      ]);
    } finally {
      setTyping(false);
    }
  }

  // Save current chat
  function saveCurrentChat() {
    if (chats.length <= 1) return;

    const firstUserMessage = chats.find(
      (chat) => chat.type === "user"
    );

    const chatToSave = {
      id: currentChatId || Date.now(),

      title: firstUserMessage
        ? firstUserMessage.text.slice(0, 35)
        : "New Chat",

      messages: chats,
    };

    setSavedChats((prev) => {
      const exists = prev.some(
        (chat) => chat.id === chatToSave.id
      );

      if (exists) {
        return prev.map((chat) =>
          chat.id === chatToSave.id
            ? chatToSave
            : chat
        );
      }

      return [...prev, chatToSave];
    });

    setCurrentChatId(chatToSave.id);
  }

  // New chat
  function newChat() {
    saveCurrentChat();

    setChats(emptyChat);
    setCurrentChatId(null);
    setMessage("");
  }

  // Open saved chat
  function openChat(id) {
    const selected = savedChats.find(
      (chat) => chat.id === id
    );

    if (!selected) return;

    setChats(selected.messages);
    setCurrentChatId(selected.id);
  }

  // Delete chat
  function deleteChat(id, event) {
    event.stopPropagation();

    setSavedChats((prev) =>
      prev.filter((chat) => chat.id !== id)
    );

    if (currentChatId === id) {
      setChats(emptyChat);
      setCurrentChatId(null);
    }
  }

  // Enter key
  function handleKeyPress(e) {
    if (e.key === "Enter") {
      sendMessage();
    }
  }

  // LOGIN
  async function handleMemberLogin(e) {
    e.preventDefault();

    if (!memberEmail || !memberPassword) {
      alert("Please enter your email and password.");
      return;
    }

    setMemberLoading(true);

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: memberEmail.trim(),
          password: memberPassword,
        });

      if (error) {
        console.error("Member login error:", error);

        alert(
          "❌ Login failed:\n\n" +
            error.message
        );

        return;
      }

      if (data.user) {
        setMember(data.user);

        setMemberEmail("");
        setMemberPassword("");
        setShowMemberLogin(false);
        setPortalSection("home");

        alert("🎉 Welcome back to Nyvora Members!");
      }
    } catch (error) {
      console.error(
        "Unexpected login error:",
        error
      );

      alert(
        "⚠️ Something went wrong:\n\n" +
          error.message
      );
    } finally {
      setMemberLoading(false);
    }
  }

  // CREATE ACCOUNT
  async function handleMemberSignup(e) {
    e.preventDefault();

    if (!memberEmail || !memberPassword) {
      alert("Please enter your email and password.");
      return;
    }

    if (memberPassword.length < 6) {
      alert(
        "⚠️ Password must be at least 6 characters long."
      );
      return;
    }

    setMemberLoading(true);

    try {
      const { data, error } =
        await supabase.auth.signUp({
          email: memberEmail.trim(),
          password: memberPassword,
        });

      if (error) {
        console.error("Signup error:", error);

        alert(
          "❌ Account creation failed:\n\n" +
            error.message
        );

        return;
      }

      if (data.user) {
        setMemberEmail("");
        setMemberPassword("");

        alert(
          "🎉 Account created!\n\n" +
            "Please check your email and click the verification link before logging in. ✉️"
        );

        setAuthMode("login");
      }
    } catch (error) {
      console.error(
        "Unexpected signup error:",
        error
      );

      alert(
        "⚠️ Something went wrong:\n\n" +
          error.message
      );
    } finally {
      setMemberLoading(false);
    }
  }

  // LOGOUT
  async function handleMemberLogout() {
    const { error } =
      await supabase.auth.signOut();

    if (error) {
      alert(
        "⚠️ Logout failed:\n\n" +
          error.message
      );
      return;
    }

    setMember(null);
    setPortalSection("home");
  }

  // Portal navigation
  function openPortalSection(section) {
    setPortalSection(section);
  }

  return (
    <>
      {/* NAVBAR */}

      <nav className="navbar">
        <button
          type="button"
          className="nyvora-logo-button"
          onClick={handleLogoClick}
          title="Nyvora AI"
        >
          <img
            src="/favicon.svg"
            alt="Nyvora AI"
          />
        </button>

        <ul className="nav-links">
          <li>Home</li>
          <li>Features</li>
          <li>About</li>
          <li>Contact</li>
        </ul>

        <button className="login-btn">
          Login
        </button>
      </nav>

      {/* MEMBER AUTH */}

      {showMemberLogin && !member && (
        <div
          className="member-overlay"
          onClick={() =>
            setShowMemberLogin(false)
          }
        >
          <div
            className="member-login"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <button
              type="button"
              className="member-close"
              onClick={() =>
                setShowMemberLogin(false)
              }
            >
              ×
            </button>

            <div className="member-icon">
              {authMode === "login"
                ? "🔐"
                : "✨"}
            </div>

            <h2>
              {authMode === "login"
                ? "Nyvora Member Login"
                : "Create Nyvora Account"}
            </h2>

            <p>
              {authMode === "login"
                ? "Exclusive portal for Nyvora members"
                : "Join the Nyvora member community"}
            </p>

            <form
              onSubmit={
                authMode === "login"
                  ? handleMemberLogin
                  : handleMemberSignup
              }
            >
              <input
                type="email"
                placeholder="Email"
                value={memberEmail}
                onChange={(e) =>
                  setMemberEmail(e.target.value)
                }
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={memberPassword}
                onChange={(e) =>
                  setMemberPassword(e.target.value)
                }
                required
              />

              <button
                type="submit"
                className="member-login-btn"
                disabled={memberLoading}
              >
                {memberLoading
                  ? authMode === "login"
                    ? "Logging in..."
                    : "Creating account..."
                  : authMode === "login"
                  ? "Login to Member Portal →"
                  : "Create Account →"}
              </button>
            </form>

            <p className="member-note">
              {authMode === "login"
                ? "Use your verified email and password to access your account. ✉️"
                : "A verification email will be sent to your email address. ✉️"}
            </p>

            <button
              type="button"
              className="auth-switch-btn"
              onClick={() => {
                setAuthMode(
                  authMode === "login"
                    ? "signup"
                    : "login"
                );

                setMemberEmail("");
                setMemberPassword("");
              }}
            >
              {authMode === "login"
                ? "New member? Create an account"
                : "Already a member? Login"}
            </button>
          </div>
        </div>
      )}

      {/* MEMBER PORTAL */}

      {member && (
        <div className="member-portal">
          <div className="member-portal-card">

            {portalSection === "home" && (
              <>
                <div className="member-portal-header">
                  <div>
                    <h1>
                      Nyvora Members 🚀
                    </h1>

                    <p>
                      Welcome, {member.email}
                    </p>
                  </div>

                  <button
                    className="member-logout"
                    onClick={handleMemberLogout}
                  >
                    Logout
                  </button>
                </div>

                <div className="member-portal-grid">

                  <div className="portal-card">
                    <div className="portal-card-icon">
                      💬
                    </div>

                    <h2>Member Chat</h2>

                    <p>
                      Chat with other Nyvora members.
                    </p>

                    <button
                      onClick={() =>
                        openPortalSection("chat")
                      }
                    >
                      Open Chat
                    </button>
                  </div>

                  <div className="portal-card">
                    <div className="portal-card-icon">
                      👥
                    </div>

                    <h2>Communities</h2>

                    <p>
                      Join and create Nyvora communities.
                    </p>

                    <button
                      onClick={() =>
                        openPortalSection("communities")
                      }
                    >
                      Explore Communities
                    </button>
                  </div>

                  <div className="portal-card">
                    <div className="portal-card-icon">
                      👤
                    </div>

                    <h2>Members</h2>

                    <p>
                      Discover the Nyvora member community.
                    </p>

                    <button
                      onClick={() =>
                        openPortalSection("members")
                      }
                    >
                      View Members
                    </button>
                  </div>

                </div>

                <div className="member-status">
                  🔐 You are securely logged in as a
                  Nyvora member.
                </div>
              </>
            )}

            {portalSection === "chat" && (
              <div className="portal-section">
                <button
                  className="portal-back"
                  onClick={() =>
                    openPortalSection("home")
                  }
                >
                  ← Back to Portal
                </button>

                <div className="portal-section-icon">
                  💬
                </div>

                <h1>Member Chat</h1>

                <p>
                  Welcome to the Nyvora member chat.
                </p>

                <div className="coming-soon-box">
                  <h2>
                    💬 Member Chat is coming next!
                  </h2>

                  <p>
                    The next step will connect this
                    section to Supabase so members can
                    actually communicate with each other.
                  </p>
                </div>
              </div>
            )}

            {portalSection === "communities" && (
              <div className="portal-section">
                <button
                  className="portal-back"
                  onClick={() =>
                    openPortalSection("home")
                  }
                >
                  ← Back to Portal
                </button>

                <div className="portal-section-icon">
                  👥
                </div>

                <h1>Communities</h1>

                <p>
                  Discover and join Nyvora communities.
                </p>

                <div className="coming-soon-box">
                  <h2>
                    👥 Communities are coming next!
                  </h2>

                  <p>
                    We will connect communities to
                    Supabase and add create, join and
                    member functionality.
                  </p>
                </div>
              </div>
            )}

            {portalSection === "members" && (
              <div className="portal-section">
                <button
                  className="portal-back"
                  onClick={() =>
                    openPortalSection("home")
                  }
                >
                  ← Back to Portal
                </button>

                <div className="portal-section-icon">
                  👤
                </div>

                <h1>Nyvora Members</h1>

                <p>
                  Discover the Nyvora member community.
                </p>

                <div className="coming-soon-box">
                  <h2>
                    👤 Member Directory is coming next!
                  </h2>

                  <p>
                    We will connect this section to
                    Supabase and display registered
                    members securely.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* MAIN APP */}

      <div className="app-layout">
        <aside className="sidebar">
          <button
            className="new-chat"
            onClick={newChat}
          >
            + New Chat
          </button>

          <h3>Recent Chats</h3>

          <ul>
            {savedChats.length === 0 ? (
              <li className="no-chats">
                No saved chats yet
              </li>
            ) : (
              savedChats.map((chat) => (
                <li
                  key={chat.id}
                  onClick={() =>
                    openChat(chat.id)
                  }
                >
                  <span>
                    {chat.title}
                  </span>

                  <button
                    className="delete-chat"
                    onClick={(e) =>
                      deleteChat(
                        chat.id,
                        e
                      )
                    }
                  >
                    ×
                  </button>
                </li>
              ))
            )}
          </ul>
        </aside>

        <main className="hero">
          <div className="hero-content">

            <h1>
              Hi, I'm{" "}
              <span>Nyvora AI</span> 🤖
            </h1>

            <h2>
              Your Personal AI Study Assistant
            </h2>

            <div className="chat-box">
              {chats.map(
                (chat, index) => (
                  <div
                    key={index}
                    className={`message ${chat.type}`}
                  >
                    {chat.text}
                  </div>
                )
              )}

              {typing && (
                <div className="message ai">
                  🤖 Nyvora is typing...
                </div>
              )}
            </div>

            <div className="chat-input">
              <input
                type="text"
                placeholder="Ask me anything..."
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                onKeyDown={handleKeyPress}
              />

              <button
                className="primary"
                onClick={sendMessage}
                disabled={typing}
              >
                {typing
                  ? "Thinking..."
                  : "Send ➜"}
              </button>
            </div>

            <button
              className="save-chat"
              onClick={saveCurrentChat}
              disabled={chats.length <= 1}
            >
              💾 Save Chat
            </button>

          </div>
        </main>
      </div>
    </>
  );
}

export default App;