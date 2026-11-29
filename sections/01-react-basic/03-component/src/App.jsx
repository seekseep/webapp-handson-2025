import Navigation from "./Navigation"
import Profile from "./Profile"
import Caution from "./Caution"
import { people } from "./data"

function App () {
  return (
    <div>
      <Navigation />
      {people.map((person, index) => {
        return (
          <Profile
            key={index}
            name={person.name}
            introduction={person.introduction}
            address={person.address}
            age={person.age} />
        )
      })}
      <Caution />
    </div>
  )
}
export default App
