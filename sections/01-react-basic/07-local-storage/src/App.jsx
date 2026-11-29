import { useState } from 'react'

function App () {
  const [values, setValues] = useState(() => {
    const profileJson = localStorage.getItem('profile')
    if (!profileJson) {
      return {
        name: '',
        bio: ''
      }
    }

    var profile = JSON.parse(profileJson)

    return {
      name: profile.name,
      bio: profile.bio
    }
  })

  function handleChangeName (event) {
    setValues({
      name: event.target.value,
      bio: values.bio
    })
    localStorage.setItem('profile', JSON.stringify(values))
  }

  function handleChangeBio (event) {
    setValues({
      name: values.name,
      bio: event.target.value
    })
    localStorage.setItem('profile', JSON.stringify(values))
  }

  return (
    <div>
      <div>
        <label>
          名前:
          <input
            type='text'
            name='name'
            value={values.name}
            onChange={handleChangeName} />
        </label>
      </div>
      <div>
        <label>
          自己紹介:
          <textarea
            value={values.bio}
            onChange={handleChangeBio} />
        </label>
      </div>
    </div>
  )
}

export default App
