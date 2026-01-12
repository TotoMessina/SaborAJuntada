
// Import Supabase using CDN in the HTML file, so we assume 'supabase' global or we import it if we were in a module system.
// Since the user requested "Vanilla JS (sin frameworks ni bundlers)", we'll rely on the global `supabase` object provided by the script tag in HTML.
// However, a cleaner way in modern vanilla JS is using ES modules. I will use ES modules syntax (export/import) and assume <script type="module"> in HTML.

const SUPABASE_URL = 'https://ypduyvbjeavtxoblscij.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlwZHV5dmJqZWF2dHhvYmxzY2lqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc4NjgxNDUsImV4cCI6MjA4MzQ0NDE0NX0.NpkXsJ7L0x_KZwQf6jQ_RglkWxd654JnznnQtznt4KA';

// Check if supabase is defined (loaded from CDN)
if (typeof supabase === 'undefined') {
  console.error('Supabase client library not loaded. Make sure to include the script tag in your HTML header.');
}

const client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// --- Auth Functions ---

export async function login(email, password) {
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

export async function logout() {
  const { error } = await client.auth.signOut();
  return { error };
}

export async function getSession() {
  const { data, error } = await client.auth.getSession();
  return { session: data.session, error };
}

export function onAuthStateChange(callback) {
  return client.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}

// --- Database Functions ---

// Fetch all products with their variants
export async function getProducts() {
  const { data, error } = await client
    .from('productos')
    .select(`
      *,
      variantes (
        id,
        nombre_variante,
        precio,
        stock
      )
    `);
  return { data, error };
}

// Create a product
// Returns the created product data (including ID)
export async function createProduct(productData) {
  const { data, error } = await client
    .from('productos')
    .insert([productData])
    .select()
    .single();
  return { data, error };
}

// Create variants for a product
export async function createVariants(variantsData) {
  const { data, error } = await client
    .from('variantes')
    .insert(variantsData)
    .select();
  return { data, error };
}

// Helper to Create Product AND Variants
export async function createProductWithVariants(product, variants) {
  // 1. Create Product
  const { data: newProduct, error: prodError } = await createProduct(product);

  if (prodError) {
    return { error: prodError };
  }

  if (!variants || variants.length === 0) {
    return { data: newProduct };
  }

  // 2. Add product_id to variants
  const variantsWithId = variants.map(v => ({
    ...v,
    producto_id: newProduct.id,
    precio: parseFloat(v.precio) // Ensure price is number
  }));

  // 3. Create Variants
  const { error: varError } = await createVariants(variantsWithId);

  if (varError) {
    // Optional: Delete product if variants fail to maintain consistency?
    // For now, return error so user knows variants failed.
    console.error("Error creating variants:", varError);
    return { data: newProduct, error: varError, partialSuccess: true };
  }

  return { data: newProduct };
}

// Upload Image to Storage
export async function uploadImage(file) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.random()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await client
    .storage
    .from('imagenes') // Bucket name
    .upload(filePath, file);

  if (error) {
    return { error };
  }

  // Get Public URL
  const { data: { publicUrl } } = client
    .storage
    .from('imagenes')
    .getPublicUrl(filePath);

  return { publicUrl };
}

// Update specific variant (price/stock)
export async function updateVariant(id, updates) {
  const { data, error } = await client
    .from('variantes')
    .update(updates)
    .eq('id', id)
    .select();

  return { data, error };
}

// --- Category Functions ---

export async function getCategories() {
  const { data, error } = await client
    .from('categorias')
    .select('*')
    .order('orden', { ascending: true });
  return { data, error };
}

export async function createCategory(nombre, orden) {
  const { data, error } = await client
    .from('categorias')
    .insert([{ nombre, orden }])
    .select();
  return { data, error };
}

export async function updateCategory(id, updates) {
  const { data, error } = await client
    .from('categorias')
    .update(updates)
    .eq('id', id);
  return { data, error };
}

export async function deleteCategory(id) {
  const { error } = await client
    .from('categorias')
    .delete()
    .eq('id', id);
  return { error };
}

export async function deleteProduct(id) {
  const { error } = await client
    .from('productos')
    .delete()
    .eq('id', id);
  return { error };
}
