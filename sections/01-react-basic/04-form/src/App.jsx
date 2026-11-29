import { useState } from 'react'

function validateName (name) {
  if (name.length < 3) {
    return '短すぎる'
  } else if (name.length > 10) {
    return '長過ぎる'
  }
  return null
}

function validateAge (age) {
  if (age < 0 || age > 200) {
    return '不正な値'
  }
  return null
}

function App () {
  const [values, setValues] = useState({
    name: '',
    age: ''
  })

  function handleChangeName (event) {
    // const nextValues ={
    //   age: values.age,
    //   name: values.name
    // }
    // nextValues.name = event.target.value
    // setValues(nextValues)
    setValues({
      ...values,
      name: event.target.value
    })
  }

  function handleChangeAge (event) {
    setValues({
      ...values,
      age: event.target.value
    })
  }

  function handleSubmit (event) {
    event.preventDefault()
    window.alert(`${values.name}さんは${values.age}歳です`)
  }

  const nameError = validateName(values.name)
  const ageError = validateAge(values.age)
  const isValid = !nameError && !ageError

  return (
    <form onSubmit={handleSubmit}>
      <label>
        名前:
        <input type="text" name="name" value={values.name} onChange={handleChangeName} />
        {nameError && <p>{nameError}</p>}
      </label>
      <label>
        年齢:
        <input type="number" name="age" value={values.age} onChange={handleChangeAge} />
        {ageError && <p>{ageError}</p>}
      </label>
      <button type="submit" disabled={!isValid}>
        {!isValid ? '入力してください' : '送信'}
      </button>
    </form>
  )
}

export default App
