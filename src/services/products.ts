interface Product {
  title: string;
  thumbnail: string;
  id: string;
}

async function getProductById(id: string | number): Promise<Product> {
  return (await fetch(`https://dummyjson.com/products/${id}`)
    .then((resp) => resp.json()));
}

async function getProducts(): Promise<[Product]> {
  const data = await fetch("https://dummyjson.com/products")
    .then((resp) => resp.json());
  const { products } = data;

  return products;
}

export { getProductById, getProducts };
