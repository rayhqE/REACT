import "./App.css";
import UserContextProvider from "./context/UserContextProvider";
import Checkout from "./components/Checkout";

function App() {
  return (
    <UserContextProvider>
      <h1>ContextAPI in React</h1>
      <h1>Sample push for rayReview</h1>
      <Checkout />
    </UserContextProvider>
  );
}

export default App;
