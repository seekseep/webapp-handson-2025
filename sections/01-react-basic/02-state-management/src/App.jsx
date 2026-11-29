import { useState } from "react";

function App () {
  const [count, setCount] = useState(0)

  function handlePlus () {
    if (count >= 10) return
    setCount(count + 1)
  }

  function handleMinus () {
    if (count <= 0) return
    setCount(count - 1)
  }

  return (
    <div>
      <h1>{count}</h1>
      <button onClick={handlePlus} disabled={count >= 10}>増やす</button>
      <button onClick={handleMinus} disabled={count <= 0}>減らす</button>
    </div>
  )
}

export default App
