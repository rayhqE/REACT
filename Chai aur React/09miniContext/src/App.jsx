import "./App.css";
import UserContextProvider from "./context/UserContextProvider";

function App() {
  return (
    <UserContextProvider>
      <h1>ContextAPI in React</h1>
      <h1>Sample push for rayReview</h1>
    </UserContextProvider>
  );
}

export default App;
