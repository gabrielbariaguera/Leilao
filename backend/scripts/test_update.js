(async () => {
  try {
    const base = 'http://192.168.100.21:3000';
    const loginRes = await fetch(base + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'teste_app@example.com', password: 'Senha123@' }),
    });
    const loginJson = await loginRes.json();
    const token = loginJson.token;
    console.log('LOGIN', loginRes.status, loginJson.user?.email);

    const listRes = await fetch(base + '/products/user/my-products', {
      headers: { Authorization: 'Bearer ' + token },
    });
    const listJson = await listRes.json();
    console.log('MY_COUNT', listRes.status, Array.isArray(listJson.products) ? listJson.products.length : 'no-array');
    if (!Array.isArray(listJson.products) || listJson.products.length === 0) return;
    const prod = listJson.products[0];
    console.log('BEFORE', prod.id, prod.initial_price, prod.current_price);

    const updRes = await fetch(base + '/products/' + prod.id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ title: prod.title, description: prod.description, initialPrice: 9999, expirationDate: prod.expiration_date, imageUrl: prod.image_url }),
    });
    const updJson = await updRes.json();
    console.log('UPDATE_STATUS', updRes.status, updJson.message || updJson.error || updJson);

    const getRes = await fetch(base + '/products/' + prod.id);
    const getJson = await getRes.json();
    console.log('AFTER', getRes.status, getJson.product.id, getJson.product.initial_price, getJson.product.current_price);
  } catch (err) {
    console.error('ERROR', err);
  }
})();
