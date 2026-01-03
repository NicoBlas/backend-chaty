# Configuración de Autenticación con Supabase

## 📋 Configuración del Archivo .env

Crea un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```env
# SUPABASE CONFIGURATION
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_KEY=tu-anon-key-aqui

# JWT CONFIGURATION
JWT_SECRET=tu-secreto-jwt-super-seguro-cambiar-en-produccion
JWT_EXPIRES_IN=7d

# APP CONFIGURATION
PORT=3000
```

### 🔑 ¿Dónde obtener las credenciales de Supabase?

1. Ve a [Supabase Dashboard](https://app.supabase.com/)
2. Selecciona tu proyecto
3. Ve a **Settings** (Configuración) → **API**
4. Copia los siguientes valores:
   - **Project URL** → `SUPABASE_URL`
   - **anon/public key** → `SUPABASE_KEY`

### 🔐 JWT_SECRET

El `JWT_SECRET` es una cadena secreta que debes generar. Puedes usar cualquiera de estos métodos:

```bash
# Opción 1: Usando Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Opción 2: Usando openssl
openssl rand -base64 64
```

## 🚀 Rutas Disponibles

### 1. POST /auth/register
Registra un nuevo usuario en Supabase.

**Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```

**Respuesta exitosa:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid-del-usuario",
    "email": "usuario@ejemplo.com"
  },
  "access_token": "jwt-token-aqui"
}
```

### 2. POST /auth/login
Inicia sesión con un usuario existente.

**Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```

**Respuesta exitosa:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid-del-usuario",
    "email": "usuario@ejemplo.com"
  },
  "access_token": "jwt-token-aqui"
}
```

### 3. GET /auth/test 🔒 (Protegida)
Ruta de prueba que requiere autenticación.

**Headers:**
```
Authorization: Bearer tu-jwt-token-aqui
```

**Respuesta exitosa:**
```json
{
  "message": "This is a protected route",
  "user": {
    "id": "uuid-del-usuario",
    "email": "usuario@ejemplo.com"
  }
}
```

## 🔄 Flujo de Autenticación

### 1. Registro/Login
Cuando el usuario se registra o inicia sesión, el servidor devuelve un `access_token` (JWT).

### 2. Guardar el Token
El cliente (frontend) debe guardar este token. Opciones comunes:
- **LocalStorage**: `localStorage.setItem('token', access_token)`
- **SessionStorage**: `sessionStorage.setItem('token', access_token)`
- **Cookies**: Más seguro, pero requiere configuración adicional
- **Estado de la app**: Redux, Zustand, Context API, etc.

### 3. Usar el Token en Requests
Para cada petición a rutas protegidas, el cliente debe incluir el token en el header:

```javascript
// Ejemplo con fetch
fetch('http://localhost:3000/auth/test', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})

// Ejemplo con axios
axios.get('http://localhost:3000/auth/test', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
```

### 4. Ejemplo Completo (JavaScript/TypeScript)

```javascript
// 1. Login
async function login(email, password) {
  const response = await fetch('http://localhost:3000/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  
  // Guardar el token
  localStorage.setItem('token', data.access_token);
  
  return data;
}

// 2. Hacer request autenticado
async function getProtectedData() {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:3000/auth/test', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  return response.json();
}

// 3. Logout (simplemente borra el token)
function logout() {
  localStorage.removeItem('token');
}
```

## 🛠️ Cómo Ejecutar el Proyecto

```bash
# Instalar dependencias (si aún no lo hiciste)
npm install

# Ejecutar en modo desarrollo
npm run start:dev

# Ejecutar en modo producción
npm run build
npm run start:prod
```

## 📝 Notas Importantes

1. **Seguridad del Token**: Nunca expongas el token en URLs o logs
2. **Expiración**: Los tokens expiran según `JWT_EXPIRES_IN` (por defecto 7 días)
3. **Refresh Token**: Para producción, considera implementar refresh tokens
4. **HTTPS**: En producción, siempre usa HTTPS
5. **Variables de Entorno**: Nunca commites el archivo `.env` a Git

## 🔒 Proteger Otras Rutas

Para proteger cualquier ruta, simplemente usa el decorador `@UseGuards(JwtAuthGuard)`:

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';

@Controller('posts')
export class PostsController {
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return 'Esta ruta está protegida';
  }
}
```

## 🧪 Probar las Rutas

Puedes usar herramientas como:
- **Postman**
- **Insomnia**
- **curl**
- **Thunder Client** (extensión de VSCode)

Ejemplo con curl:

```bash
# Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# Test (reemplaza TOKEN con el token recibido)
curl -X GET http://localhost:3000/auth/test \
  -H "Authorization: Bearer TOKEN"
```

