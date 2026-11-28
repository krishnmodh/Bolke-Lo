import { useEffect, useRef, useState } from "react";
import {
  Mic,
  ShoppingBasket,
  Store,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Clock3,
  PackageCheck,
  RefreshCw,
  AlertCircle,
  Volume2,
  Languages,
} from "lucide-react";

import {
  getOrders,
  createOrder,
  updateOrderStatus,
} from "./services/api";

import "./App.css";

const SHOP_NAME = "Krishna General Store";

const LANGUAGES = [
  { label: "Hindi", code: "hi-IN" },
  { label: "Gujarati", code: "gu-IN" },
  { label: "English", code: "en-IN" },
];

const STATUSES = [
  "Accepted",
  "Preparing",
  "Ready for Pickup",
  "Completed",
];

const PRODUCTS = [
  { id: 1, name: "Rice", unit: "kg", words: ["rice", "chawal", "चावल", "ચોખા"] },
  { id: 2, name: "Wheat Flour", unit: "kg", words: ["wheat flour", "flour", "atta", "आटा", "ઘઉંનો લોટ"] },
  { id: 3, name: "Sugar", unit: "kg", words: ["sugar", "cheeni", "चीनी", "ખાંડ"] },
  { id: 4, name: "Cooking Oil", unit: "litre", words: ["cooking oil", "oil", "tel", "तेल", "તેલ"] },
  { id: 5, name: "Milk", unit: "litre", words: ["milk", "doodh", "दूध", "દૂધ"] },
  { id: 6, name: "Maggi", unit: "pack", words: ["maggi", "मॅगी", "મેગી"] },
  { id: 7, name: "Salt", unit: "kg", words: ["salt", "namak", "नमक", "મીઠું"] },
  { id: 8, name: "Tea", unit: "pack", words: ["tea", "chai", "चाय", "ચા"] },
];

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5,
  chhe: 6, saat: 7, aath: 8, nau: 9, das: 10,
  एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5,
  छह: 6, सात: 7, आठ: 8, नौ: 9, दस: 10,
  એક: 1, બે: 2, ત્રણ: 3, ચાર: 4, પાંચ: 5,
  છ: 6, સાત: 7, આઠ: 8, નવ: 9, દસ: 10,
};

function identifyProducts(text) {
  const normalized = text.toLowerCase();
  const found = [];

  PRODUCTS.forEach((product) => {
    let index = -1;

    for (const word of product.words) {
      const position = normalized.indexOf(word.toLowerCase());

      if (position !== -1) {
        index = position;
        break;
      }
    }

    if (index !== -1) {
      const precedingWords = normalized
        .slice(0, index)
        .trim()
        .split(/\s+/)
        .slice(-3);

      let quantity = 1;

      for (let i = precedingWords.length - 1; i >= 0; i--) {
        const word = precedingWords[i];

        if (/^\d+$/.test(word)) {
          quantity = Math.max(1, Number(word));
          break;
        }

        if (NUMBER_WORDS[word]) {
          quantity = NUMBER_WORDS[word];
          break;
        }
      }

      found.push({
        id: product.id,
        name: product.name,
        quantity,
        unit: product.unit,
      });
    }
  });

  return found;
}

function App() {
  const [activeTab, setActiveTab] = useState("customer");
  const [language, setLanguage] = useState("hi-IN");
  const [inputText, setInputText] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);

  const [orderId, setOrderId] = useState(
    localStorage.getItem("bolkelo_order_id") || null
  );

  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const recognitionRef = useRef(null);

  // Load orders from backend
  const loadOrders = async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getOrders();
      setOrders(data);

      const savedId = localStorage.getItem("bolkelo_order_id");

      if (savedId) {
        setOrderId(savedId);
      } else if (data.length > 0) {
        setOrderId(data[0].order_id);
        localStorage.setItem(
          "bolkelo_order_id",
          data[0].order_id
        );
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load orders. Please check the backend.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();

    return () => recognitionRef.current?.abort();
  }, []);

  // Voice recognition
  const startListening = () => {
    setError("");
    setSuccessMessage("");

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported. Please use Chrome or type your list.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();

      recognition.lang = language;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognitionRef.current = recognition;

      recognition.onstart = () => setIsListening(true);

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;

        setInputText((previous) =>
          previous ? `${previous} ${transcript}` : transcript
        );
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed") {
          setError("Please allow microphone access.");
        } else if (event.error === "no-speech") {
          setError("No speech detected. Please try again.");
        } else if (event.error === "network") {
          setError("Speech recognition network error. Check your internet.");
        } else {
          setError("Speech recognition failed. Please try again.");
        }
      };

      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
      setError("Unable to start microphone. Please try again.");
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  // Process voice or typed list
  const processInput = () => {
    setError("");
    setSuccessMessage("");

    if (!inputText.trim()) {
      setError("Please speak or enter your grocery list.");
      return;
    }

    const detectedItems = identifyProducts(inputText);

    if (detectedItems.length === 0) {
      setError("No supported products detected. Please try another grocery list.");
      return;
    }

    setCartItems((previous) => {
      const updated = [...previous];

      detectedItems.forEach((newItem) => {
        const existing = updated.find(
          (item) => item.id === newItem.id
        );

        if (existing) {
          existing.quantity += newItem.quantity;
        } else {
          updated.push(newItem);
        }
      });

      return updated;
    });

    setInputText("");
    setSuccessMessage(`${detectedItems.length} product(s) added to your list.`);
  };

  // Cart quantity controls
  const increaseQuantity = (id) => {
    setCartItems((items) =>
      items.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id) => {
    setCartItems((items) =>
      items
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCartItems((items) =>
      items.filter((item) => item.id !== id)
    );
  };

  // Place order
  const placeOrder = async () => {
    if (cartItems.length === 0) {
      setError("Please add products before placing an order.");
      return;
    }

    try {
      setIsPlacingOrder(true);
      setError("");
      setSuccessMessage("");

      const data = await createOrder({
        shop_name: SHOP_NAME,
        items: cartItems.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
        })),
      });

      setOrderId(data.order_id);

      localStorage.setItem(
        "bolkelo_order_id",
        data.order_id
      );

      setCartItems([]);

      await loadOrders();

      setSuccessMessage(
        `Order placed successfully! Your Order ID is ${data.order_id}.`
      );
    } catch (err) {
      console.error(err);
      setError("Unable to place your order. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Update shopkeeper order status
  const updateStatus = async (id, status) => {
    try {
      setError("");

      const updatedOrder = await updateOrderStatus(id, status);

      setOrders((previous) =>
        previous.map((order) =>
          order.order_id === id ? updatedOrder : order
        )
      );

      setSuccessMessage(`Order ${id} updated to ${status}.`);
    } catch (err) {
      console.error(err);
      setError("Unable to update order status.");
    }
  };

  const currentOrder = orders.find(
    (order) => order.order_id === orderId
  );

  const pendingOrders = orders.filter(
    (order) =>
      ["Pending", "Accepted", "Preparing"].includes(order.status)
  ).length;

  const readyOrders = orders.filter(
    (order) => order.status === "Ready for Pickup"
  ).length;

  // Customer page
  const renderCustomerDashboard = () => (
    <div className="container">
      <div className="hero">
        <div>
          <div className="badge">
            <Mic size={14} />
            VOICE-FIRST GROCERY ORDERING
          </div>

          <h1>
            Speak Your List.
            <br />
            <span>Skip the Queue.</span>
          </h1>

          <p>
            Order groceries using your voice.
            Your local shopkeeper prepares your order,
            and you simply pick it up.
          </p>
        </div>

        <div className="hero-art">
          <ShoppingBasket size={65} />
          <span>BolKe Lo</span>
        </div>
      </div>

      <div className="order-section">
        <div className="shop-card">
          <div className="shop-icon">
            <Store size={25} />
          </div>

          <div className="shop-info">
            <strong>{SHOP_NAME}</strong>
            <small>Your neighbourhood grocery store</small>
          </div>

          <span className="open-status">● Open</span>
        </div>

        {/* Voice input card - original layout */}
        <div className="voice-card">
          <div className="voice-top">
            <div>
              <span className="step-label">STEP 01</span>
              <h3>Tell Us Your Grocery List</h3>
              <p>Speak naturally in your preferred language.</p>
            </div>

            <div className="language-select">
              <Languages size={17} />

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={isListening ? "mic-area listening" : "mic-area"}>
            <button
              className="mic-button"
              onClick={isListening ? stopListening : startListening}
              type="button"
            >
              <Mic size={35} />
            </button>

            <strong>
              {isListening ? "Listening..." : "Tap to Speak"}
            </strong>

            <small>
              {isListening
                ? "Speak your grocery items now."
                : "Your voice will be converted into a grocery list."}
            </small>
          </div>

          <div className="example">
            <Volume2 size={18} />
            <div>
              <strong>Try saying:</strong>
              <br />
              "2 kg rice, 1 litre oil and 1 kg sugar"
            </div>
          </div>

          <div className="input-area">
            <label htmlFor="grocery-input">
              Or type your grocery list
            </label>

            <textarea
              id="grocery-input"
              placeholder="Example: 2 kg rice, 1 litre oil, 1 kg sugar..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />

            <button
              className="primary-btn"
              onClick={processInput}
              type="button"
            >
              <Plus size={18} />
              Add to Grocery List
            </button>
          </div>
        </div>

        {error && (
          <div className="message">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {successMessage && (
          <div className="message">
            <CheckCircle2 size={17} />
            {successMessage}
          </div>
        )}

        {/* Grocery list - original layout */}
        <div className="list-card">
          <div className="section-heading">
            <div>
              <span className="step-label">STEP 02</span>
              <h2>Your Grocery List</h2>
              <p>Review and edit your items before ordering.</p>
            </div>

            <span className="count">
              {cartItems.length} Items
            </span>
          </div>

          {cartItems.length === 0 ? (
            <div className="empty">
              <ShoppingBasket size={42} />
              <h3>Your list is empty</h3>
              <p>Speak or type your grocery items to get started.</p>
            </div>
          ) : (
            <>
              {cartItems.map((item) => (
                <div className="grocery-row" key={item.id}>
                  <div className="product-icon">
                    <ShoppingBasket size={22} />
                  </div>

                  <div className="product-name">
                    <strong>{item.name}</strong>
                    <small>Per {item.unit}</small>
                  </div>

                  <div className="quantity">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(item.id)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>

                    <strong>{item.quantity}</strong>

                    <button
                      type="button"
                      onClick={() => increaseQuantity(item.id)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    className="delete-btn"
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}

              <div className="confirm-btn">
                <div className="count">
                  Total products: {cartItems.length}
                </div>

                <button
                  className="primary-btn"
                  onClick={placeOrder}
                  disabled={isPlacingOrder}
                  type="button"
                >
                  <CheckCircle2 size={18} />
                  {isPlacingOrder ? "Placing Order..." : "Confirm & Place Order"}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Customer order tracking */}
        {currentOrder && (
          <div className="success-card">
            <CheckCircle2 size={35} />

            <h3>Your Order Has Been Placed!</h3>

            <p>
              Order ID: <strong>{currentOrder.order_id}</strong>
            </p>

            <p>
              Shop: <strong>{currentOrder.shop_name}</strong>
            </p>

            <p>
              Status: <strong>{currentOrder.status}</strong>
            </p>

            <div>
              {currentOrder.items?.map((item, index) => (
                <p key={index}>
                  {item.product_name} — {item.quantity} {item.unit}
                </p>
              ))}
            </div>

            <button onClick={loadOrders} type="button">
              <RefreshCw size={15} /> Refresh Order Status
            </button>
          </div>
        )}

        {!currentOrder && orderId && (
          <div className="success-card">
            <p>Your saved Order ID: {orderId}</p>
            <button onClick={loadOrders} type="button">
              <RefreshCw size={15} /> Refresh Order
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // Shopkeeper page
  const renderShopkeeperDashboard = () => (
    <div className="container dashboard">
      <div className="badge">
        <Store size={15} />
        SHOPKEEPER DASHBOARD
      </div>

      <h1>
        Manage Your <span>Orders.</span>
      </h1>

      <p>
        View incoming grocery orders and prepare them for customer pickup.
      </p>

      {error && <div className="message">{error}</div>}
      {successMessage && <div className="message">{successMessage}</div>}

      <div className="stats">
        <div>
          <ShoppingBasket size={23} />
          <strong>{orders.length}</strong>
          <small>Total Orders</small>
        </div>

        <div>
          <Clock3 size={23} />
          <strong>{pendingOrders}</strong>
          <small>Active Orders</small>
        </div>

        <div>
          <PackageCheck size={23} />
          <strong>{readyOrders}</strong>
          <small>Ready for Pickup</small>
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h2>Customer Orders</h2>
          <p>Manage and update incoming orders.</p>
        </div>

        <button
          className="status-btn"
          onClick={loadOrders}
          type="button"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="empty">
          <RefreshCw size={30} />
          <p>Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty">
          <ShoppingBasket size={40} />
          <h3>No orders yet</h3>
          <p>New customer orders will appear here.</p>
        </div>
      ) : (
        orders.map((order) => (
          <div className="order-card" key={order.order_id}>
            <div className="order-header">
              <div>
                <strong>Order #{order.order_id}</strong>
                <small>{order.shop_name}</small>
                <small>{order.created_at}</small>
              </div>

              <span className="count">{order.status}</span>
            </div>

            <h3>Ordered Items</h3>

            {order.items?.map((item, index) => (
              <div className="order-item" key={index}>
                <span>{item.product_name}</span>
                <strong>{item.quantity} {item.unit}</strong>
              </div>
            ))}

            <div className="status-actions">
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={
                    order.status === status
                      ? "status-btn selected"
                      : "status-btn"
                  }
                  disabled={order.status === status}
                  onClick={() =>
                    updateStatus(order.order_id, status)
                  }
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">
            <ShoppingBasket size={25} />
          </div>

          <div>
            <h2>
              BolKe <span>Lo</span>
            </h2>
            <small>Speak Your List. Skip the Queue.</small>
          </div>
        </div>

        <div className="nav-actions">
          <button
            className={activeTab === "customer" ? "nav-btn active" : "nav-btn"}
            onClick={() => {
              setActiveTab("customer");
              setError("");
              setSuccessMessage("");
            }}
            type="button"
          >
            <ShoppingBasket size={17} />
            Customer
          </button>

          <button
            className={activeTab === "shopkeeper" ? "nav-btn active" : "nav-btn"}
            onClick={() => {
              setActiveTab("shopkeeper");
              setError("");
              setSuccessMessage("");
            }}
            type="button"
          >
            <Store size={17} />
            Shopkeeper
          </button>
        </div>
      </nav>

      <main>
        {activeTab === "customer"
          ? renderCustomerDashboard()
          : renderShopkeeperDashboard()}
      </main>

      <footer>
        <div className="brand-footer">
          BolKe <span>Lo</span>
        </div>

        <p>Speak Your List. Skip the Queue. Save Time.</p>
        <small>© 2026 BolKe Lo. Empowering local kirana stores.</small>
      </footer>
    </div>
  );
}

export default App;