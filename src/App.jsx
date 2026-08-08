import "./App.css";
import { useEffect, useState } from "react";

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



  async function sendMessage() {

    if (message.trim() === "" || typing) return;


    const userMessage = message.trim();


    const userChat = {
      text: userMessage,
      type: "user",
    };


    setChats((prev) => [
      ...prev,
      userChat,
    ]);


    setMessage("");
    setTyping(true);


    try {

      const response = await fetch(
        "https://https://nyvora-ai.onrender.com/api/chat"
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


      return [
        ...prev,
        chatToSave,
      ];

    });


    setCurrentChatId(chatToSave.id);

  }  function newChat() {

    saveCurrentChat();

    setChats(emptyChat);
    setCurrentChatId(null);
    setMessage("");

  }



  function openChat(id) {

    const selected = savedChats.find(
      (chat) => chat.id === id
    );


    if (!selected) return;


    setChats(selected.messages);
    setCurrentChatId(selected.id);

  }



  function deleteChat(id, event) {

    event.stopPropagation();


    setSavedChats((prev) =>
      prev.filter(
        (chat) => chat.id !== id
      )
    );


    if (currentChatId === id) {

      setChats(emptyChat);
      setCurrentChatId(null);

    }

  }



  function handleKeyPress(e) {

    if (e.key === "Enter") {

      sendMessage();

    }

  }



  return (
    <>


      <nav className="navbar">

        <h2>
          Nyvora AI 🤖
        </h2>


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



      <div className="app-layout">


        <aside className="sidebar">


          <button
            className="new-chat"
            onClick={newChat}
          >

            + New Chat

          </button>



          <h3>
            Recent Chats
          </h3>



          <ul>


            {
              savedChats.length === 0 ? (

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
                        deleteChat(chat.id, e)
                      }

                    >

                      ×

                    </button>


                  </li>


                ))


              )

            }


          </ul>


        </aside>        <main className="hero">


          <div className="hero-content">


            <h1>
              Hi, I'm <span>Nyvora AI</span> 🤖
            </h1>


            <h2>
              Your Personal AI Study Assistant
            </h2>



            <div className="chat-box">


              {
                chats.map((chat, index) => (

                  <div
                    key={index}
                    className={`message ${chat.type}`}
                  >

                    {chat.text}

                  </div>

                ))
              }



              {
                typing && (

                  <div className="message ai">

                    🤖 Nyvora is typing...

                  </div>

                )
              }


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

                {typing ? "Thinking..." : "Send ➜"}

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