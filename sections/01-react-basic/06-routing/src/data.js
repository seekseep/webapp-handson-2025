const productsBySaleName = {
  'monthlydealevent': [{
    id: 'B09M2XFRCF',
    name: 'ポップコーン',
    price: 1000,
    description: 'おいしいポップコーンです。'
  }, {
    id: 'X00X0XXXXX',
    name: 'コーラ',
    price: 300,
    description: '普通のコーラです。'
  }],
  'specialevent': [{
    id: 'Y00Y0YYYYY',
    name: 'ポテトチップス',
    price: 200,
    description: 'おいしいポテトチップスです。'
  }, {
    id: 'Z00Z0ZZZZZ',
    name: 'オレンジジュース',
    price: 400,
    description: 'おいしいオレンジジュースです。'
  }]
}

export function getSales () {
  return Object.keys(productsBySaleName)
}

export function getSaleProducts (saleName) {
  return productsBySaleName[saleName]
}

export function getSaleProduct (saleName, productId) {
  const saleProducts = productsBySaleName[saleName]
  for (const product of saleProducts) {
    if (product.id === productId) {
      return product
    }
  }
  return null
}
