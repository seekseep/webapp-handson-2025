import { useState, useEffect } from 'react'

async function fetchAddressByZipcode (zipcode) {
  const response = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${zipcode}`)
  const data = await response.json()

  if (data.results === null) {
    throw new Error('存在しない郵便番号です')
  }

  return data.results[0]
}

function App () {
  const [address, setAddress] = useState({
    zipcode: '',
    address1: '',
    address2: '',
    address3: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function fetchAddress (zipCode) {
    setLoading(true)
    try {
      const address = await fetchAddressByZipcode(zipCode)
      setAddress(address)
    } catch (error) {
      setError(error.message)
    }
    setLoading(false)
  }

  useEffect(() => {
    const url = new URL(window.location.href)
    const zipCode = url.searchParams.get('zipcode')
    if (!zipCode) return
    fetchAddress(zipCode)
  }, [])

  const zipcode = new URL(window.location.href).searchParams.get('zipcode') ?? ''
  return (
    <div>
      <h1>住所を表示する</h1>
      {error && <p>{error}</p>}
      {loading && <p>ローディング中...</p>}
      <form action="." method="get">
        <label>
          郵便番号
          <input name="zipcode" defaultValue={zipcode} />
        </label>
        <button type="submit">検索</button>
      </form>
      <dl>
        <dt>郵便番号</dt>
        <dd>{address.zipcode}</dd>
        <dt>住所1</dt>
        <dd>{address.address1}</dd>
        <dt>住所2</dt>
        <dd>{address.address2}</dd>
        <dt>住所3</dt>
        <dd>{address.address3}</dd>
      </dl>
    </div>
  )
}

export default App
