const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_for_development_only_minimum_32_chars';

// Mapeo de company_id a company_name
const companies = {
  'CAS': 'Empresa CAS',
  'CAN': 'Empresa CAN'
};

// Datos en memoria (local storage)
let users = [
  // Admin del sistema (sin company_id)
  {
    user_id: 1,
    username: 'admin',
    email: 'admin@sistema.com',
    password_hash: '$2b$10$EhJu.B4X5fV.tD/DeuiwIeI1D0d291bL6l0elTUi4sUmWwHVgp55i', // admin123
    full_name: 'Administrador del Sistema',
    roles: ['admin'],
    company_id: null,
    company_name: null,
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  },
  // Usuarios CAS
  {
    user_id: 2,
    username: 'cas.admin',
    email: 'admin@cas.com',
    password_hash: '$2b$10$BRh4SNgaq1Wv64wEyNzqNe0lIc6aC4H4YaQvDM41/QKiL1eCYB8WO', // cas123
    full_name: 'Administrador CAS',
    roles: ['company_admin'],
    company_id: 'CAS',
    company_name: 'Empresa CAS',
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  },
  {
    user_id: 3,
    username: 'cas.responsable1',
    email: 'responsable1@cas.com',
    password_hash: '$2b$10$BRh4SNgaq1Wv64wEyNzqNe0lIc6aC4H4YaQvDM41/QKiL1eCYB8WO', // cas123
    full_name: 'Responsable 1 CAS',
    roles: ['user_responsible'],
    company_id: 'CAS',
    company_name: 'Empresa CAS',
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  },
  {
    user_id: 4,
    username: 'cas.responsable2',
    email: 'responsable2@cas.com',
    password_hash: '$2b$10$BRh4SNgaq1Wv64wEyNzqNe0lIc6aC4H4YaQvDM41/QKiL1eCYB8WO', // cas123
    full_name: 'Responsable 2 CAS',
    roles: ['user_responsible'],
    company_id: 'CAS',
    company_name: 'Empresa CAS',
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  },
  {
    user_id: 5,
    username: 'cas.control',
    email: 'control@cas.com',
    password_hash: '$2b$10$BRh4SNgaq1Wv64wEyNzqNe0lIc6aC4H4YaQvDM41/QKiL1eCYB8WO', // cas123
    full_name: 'Usuario Control CAS',
    roles: ['user_control'],
    company_id: 'CAS',
    company_name: 'Empresa CAS',
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  },
  // Usuarios CAN
  {
    user_id: 6,
    username: 'can.admin',
    email: 'admin@can.com',
    password_hash: '$2b$10$agNzk.smiGa22GeRJddYaukujYBb6p8h7xv0IV1efMlE.XaWS9MbK', // can123
    full_name: 'Administrador CAN',
    roles: ['company_admin'],
    company_id: 'CAN',
    company_name: 'Empresa CAN',
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  },
  {
    user_id: 7,
    username: 'can.responsable1',
    email: 'responsable1@can.com',
    password_hash: '$2b$10$agNzk.smiGa22GeRJddYaukujYBb6p8h7xv0IV1efMlE.XaWS9MbK', // can123
    full_name: 'Responsable 1 CAN',
    roles: ['user_responsible'],
    company_id: 'CAN',
    company_name: 'Empresa CAN',
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  },
  {
    user_id: 8,
    username: 'can.responsable2',
    email: 'responsable2@can.com',
    password_hash: '$2b$10$agNzk.smiGa22GeRJddYaukujYBb6p8h7xv0IV1efMlE.XaWS9MbK', // can123
    full_name: 'Responsable 2 CAN',
    roles: ['user_responsible'],
    company_id: 'CAN',
    company_name: 'Empresa CAN',
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  },
  {
    user_id: 9,
    username: 'can.control',
    email: 'control@can.com',
    password_hash: '$2b$10$agNzk.smiGa22GeRJddYaukujYBb6p8h7xv0IV1efMlE.XaWS9MbK', // can123
    full_name: 'Usuario Control CAN',
    roles: ['user_control'],
    company_id: 'CAN',
    company_name: 'Empresa CAN',
    is_active: true,
    created_at: new Date().toISOString(),
    last_login: null
  }
];

let applications = [
  {
    app_id: 1,
    app_name: 'Demo App',
    app_key: 'app_demo_123',
    app_secret: 'secret_demo_456',
    description: 'Aplicación de demostración',
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    app_id: 2,
    app_name: 'Test App',
    app_key: 'app_test_789',
    app_secret: 'secret_test_012',
    description: 'Aplicación de pruebas',
    is_active: true,
    created_at: new Date().toISOString()
  }
];

let roles = [
  {
    role_id: 1,
    role_name: 'admin',
    description: 'Administrador del sistema',
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    role_id: 2,
    role_name: 'company_admin',
    description: 'Administrador de Empresa',
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    role_id: 3,
    role_name: 'user_control',
    description: 'Usuario Control',
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    role_id: 4,
    role_name: 'user_responsible',
    description: 'Usuario Responsable',
    is_active: true,
    created_at: new Date().toISOString()
  }
];

let permissions = [
  // Solo permisos específicos para usuarios parciales
  {
    permission_id: 1,
    user_id: 3, // usuario parcial
    role_id: 3,
    app_id: 1,
    table_name: 'users',
    actions: ['read'],
    environment: 'produccion',
    created_at: new Date().toISOString()
  }
];

let nextUserId = 10;
let nextAppId = 3;
let nextRoleId = 4;
let nextPermissionId = 4;
const DATA_FILE = path.join(__dirname, 'simple-server-memory-db.json');

function saveData() {
  const data = {
    users,
    applications,
    roles,
    permissions,
    nextUserId,
    nextAppId,
    nextRoleId,
    nextPermissionId
  };

  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error guardando datos en JSON:', error.message);
  }
}

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    saveData();
    console.log(`Base JSON creada en: ${DATA_FILE}`);
    return;
  }

  try {
    const rawData = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(rawData);

    if (Array.isArray(data.users)) users = data.users;
    if (Array.isArray(data.applications)) applications = data.applications;
    if (Array.isArray(data.roles)) roles = data.roles;
    if (Array.isArray(data.permissions)) permissions = data.permissions;

    if (Number.isInteger(data.nextUserId)) nextUserId = data.nextUserId;
    if (Number.isInteger(data.nextAppId)) nextAppId = data.nextAppId;
    if (Number.isInteger(data.nextRoleId)) nextRoleId = data.nextRoleId;
    if (Number.isInteger(data.nextPermissionId)) nextPermissionId = data.nextPermissionId;

    console.log(`Datos cargados desde JSON: ${DATA_FILE}`);
  } catch (error) {
    console.error('Error cargando JSON, usando datos por defecto:', error.message);
  }
}

loadData();

// Función para verificar permisos basada en roles
function checkPermission(userId, table, action, environment) {
  const user = users.find(u => u.user_id == userId);
  if (!user) return false;

  const userRoles = user.roles || [];

  // Admin: acceso total
  if (userRoles.includes('admin')) {
    return true;
  }

  // Verificar si el usuario tiene roles específicos
  const isCompanyAdmin = userRoles.includes('company_admin');
  const isUserControl = userRoles.includes('user_control');
  const isUserResponsible = userRoles.includes('user_responsible');

  // Company Admin: acceso completo a su empresa
  if (isCompanyAdmin) {
    return true;
  }

  // User Control: permisos específicos asignados
  if (isUserControl) {
    const permission = permissions.find(p => 
      p.user_id == userId && 
      p.table_name === table && 
      p.actions.includes(action) &&
      p.environment === environment
    );
    return !!permission;
  }

  // User Responsible: permisos limitados
  if (isUserResponsible) {
    // Solo lectura en producción, lectura/escritura en desarrollo
    if (action === 'read') return true;
    if (action === 'write' && environment === 'desarrollo') return true;
    return false;
  }

  return false;
}

// Función para obtener company_name desde company_id
function getCompanyName(companyId) {
  if (!companyId) return null;
  
  // Buscar en el mapeo
  if (companies[companyId]) {
    return companies[companyId];
  }
  
  // Si no está en el mapeo, buscar en usuarios
  const user = users.find(u => u.company_id === companyId);
  if (user && user.company_name) {
    return user.company_name;
  }
  
  return null;
}

// Middleware básico
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de autenticación simple
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      error: 'Token de acceso requerido' 
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        success: false, 
        error: 'Token inválido' 
      });
    }
    req.user = user;
    next();
  });
};

// Rutas básicas
app.get('/', (req, res) => {
  res.json({
    name: 'Simple User Management Server (Memory)',
    version: '1.0.0',
    description: 'Servidor simplificado para gestión de usuarios con datos en memoria',
    status: 'running',
    endpoints: {
      auth: '/api/auth/login',
      users: '/api/users',
      applications: '/api/applications'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ===== AUTENTICACIÓN =====
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, app_id } = req.body;

    if (!username || !password || !app_id) {
      return res.status(400).json({
        success: false,
        error: 'username, password y app_id son requeridos'
      });
    }

    // Buscar usuario
    const user = users.find(u => u.username === username && u.is_active);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    // Verificar aplicación
    const app = applications.find(a => a.app_id == app_id && a.is_active);
    if (!app) {
      return res.status(400).json({
        success: false,
        error: 'Aplicación no válida'
      });
    }

    // Obtener company_id y company_name del usuario
    const companyId = user.company_id || null;
    const companyName = user.company_name || (companyId ? getCompanyName(companyId) : null);

    // Obtener roles del usuario (array)
    const userRoles = user.roles || [];

    // Generar token con company_id y company_name
    const tokenPayload = {
      user_id: user.user_id, 
      username: user.username,
      email: user.email,
      app_id: app_id,
      roles: userRoles,  // Array de roles
    };
    
    // Solo incluir company_id y company_name si el usuario tiene empresa
    if (companyId) {
      tokenPayload.company_id = companyId;
      tokenPayload.company_name = companyName;
    }
    
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '24h' });

    // Actualizar último login
    user.last_login = new Date().toISOString();
    saveData();

    res.json({
      success: true,
      data: {
        token,
        user: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          roles: userRoles,  // Array de roles
          company_id: companyId,  // Mantener para referencia interna
          company_name: companyName,  // Incluir company_name en la respuesta
          is_active: user.is_active,
          created_at: user.created_at
        }
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.get('/api/auth/applications', (req, res) => {
  try {
    const activeApps = applications.filter(app => app.is_active);
    
    res.json({
      success: true,
      data: {
        applications: activeApps,
        total: activeApps.length
      }
    });

  } catch (error) {
    console.error('Error obteniendo aplicaciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// Endpoint para obtener información del usuario actual
app.get('/api/auth/me', authenticateToken, (req, res) => {
  try {
    // El usuario ya está autenticado por el middleware
    const tokenUser = req.user;
    
    // Buscar el usuario completo en la base de datos en memoria
    const user = users.find(u => u.user_id == tokenUser.user_id && u.is_active);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    // Obtener company_id y company_name
    const companyId = user.company_id || null;
    const companyName = user.company_name || (companyId ? getCompanyName(companyId) : null);

    res.json({
      success: true,
      data: {
        user: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          roles: user.roles || [],
          company_id: companyId,
          company_name: companyName,
          is_active: user.is_active,
          created_at: user.created_at,
          last_login: user.last_login
        },
        application: {
          app_id: tokenUser.app_id,
          app_key: applications.find(a => a.app_id == tokenUser.app_id)?.app_key || null
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo usuario actual:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// ===== GESTIÓN DE USUARIOS =====
app.get('/api/users', (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let filteredUsers = users;
    
    if (search) {
      filteredUsers = users.filter(user => 
        user.username.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        (user.full_name && user.full_name.toLowerCase().includes(search.toLowerCase()))
      );
    }

    const paginatedUsers = filteredUsers.slice(offset, offset + Number(limit));
    const total = filteredUsers.length;

    // Asegurar que todos los usuarios tengan company_name
    const usersWithCompanyName = paginatedUsers.map(user => ({
      ...user,
      company_name: user.company_name || getCompanyName(user.company_id) || 'Sin empresa',
      roles: user.roles || []
    }));

    res.json({
      success: true,
      data: {
        users: usersWithCompanyName,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo usuarios:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { username, email, password, full_name, role } = req.body;

    if (!username || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        error: 'username, email, password y role son requeridos'
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'El usuario o email ya existe'
      });
    }

    // Hash de la contraseña
    const password_hash = await bcrypt.hash(password, 10);

    // Obtener company_name si se proporciona company_id
    const companyId = req.body.company_id || '507f1f77bcf86cd799439011';
    const companyName = getCompanyName(companyId) || 'Empresa Demo S.A.';

    // Convertir role a array de roles
    const rolesArray = Array.isArray(role) ? role : [role];

    // Crear usuario
    const newUser = {
      user_id: nextUserId++,
      username,
      email,
      password_hash,
      full_name,
      roles: rolesArray,  // Array de roles
      role: rolesArray[0],  // Mantener role para compatibilidad
      company_id: companyId,
      company_name: companyName,
      is_active: true,
      created_at: new Date().toISOString(),
      last_login: null
    };

    users.push(newUser);
    saveData();

    res.status(201).json({
      success: true,
      data: {
        user_id: newUser.user_id,
        username: newUser.username,
        email: newUser.email,
        full_name: newUser.full_name,
        is_active: newUser.is_active,
        created_at: newUser.created_at
      },
      message: 'Usuario creado exitosamente'
    });

  } catch (error) {
    console.error('Error creando usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.put('/api/users/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, full_name, role, roles, company_id, is_active } = req.body;

    const userIndex = users.findIndex(u => u.user_id == id);
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    // Verificar si el nuevo username/email ya existe en otro usuario
    if (username || email) {
      const conflictUser = users.find(u => 
        (u.username === username || u.email === email) && u.user_id != id
      );

      if (conflictUser) {
        return res.status(409).json({
          success: false,
          error: 'El username o email ya existe en otro usuario'
        });
      }
    }

    // Actualizar usuario
    if (username) users[userIndex].username = username;
    if (email) users[userIndex].email = email;
    if (full_name !== undefined) users[userIndex].full_name = full_name;
    if (is_active !== undefined) users[userIndex].is_active = is_active;
    
    // Actualizar roles
    if (roles !== undefined) {
      users[userIndex].roles = Array.isArray(roles) ? roles : [roles];
      users[userIndex].role = users[userIndex].roles[0]; // Compatibilidad
    } else if (role !== undefined) {
      users[userIndex].roles = [role];
      users[userIndex].role = role;
    }
    
    // Actualizar company_id y company_name
    if (company_id !== undefined) {
      users[userIndex].company_id = company_id;
      users[userIndex].company_name = getCompanyName(company_id) || 'Empresa Demo S.A.';
    }
    
    users[userIndex].updated_at = new Date().toISOString();
    saveData();

    res.json({
      success: true,
      data: users[userIndex],
      message: 'Usuario actualizado exitosamente'
    });

  } catch (error) {
    console.error('Error actualizando usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.delete('/api/users/:id', (req, res) => {
  try {
    const { id } = req.params;

    const userIndex = users.findIndex(u => u.user_id == id);
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    // Desactivar usuario (soft delete)
    users[userIndex].is_active = false;
    users[userIndex].updated_at = new Date().toISOString();
    saveData();

    res.json({
      success: true,
      message: 'Usuario desactivado exitosamente'
    });

  } catch (error) {
    console.error('Error desactivando usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.get('/api/users/stats', (req, res) => {
  try {
    const total = users.length;
    const active = users.filter(u => u.is_active).length;
    const inactive = total - active;
    const today = new Date().toDateString();
    const createdToday = users.filter(u => new Date(u.created_at).toDateString() === today).length;
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const createdThisWeek = users.filter(u => new Date(u.created_at) >= weekAgo).length;
    
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    const createdThisMonth = users.filter(u => new Date(u.created_at) >= monthAgo).length;
    
    res.json({
      success: true,
      data: {
        total,
        active,
        inactive,
        created_today: createdToday,
        created_this_week: createdThisWeek,
        created_this_month: createdThisMonth
      }
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas de usuarios:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// ===== GESTIÓN DE APLICACIONES =====
app.get('/api/applications', (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        applications: applications,
        total: applications.length
      }
    });

  } catch (error) {
    console.error('Error obteniendo aplicaciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.post('/api/applications', (req, res) => {
  try {
    const { app_name, description } = req.body;

    if (!app_name) {
      return res.status(400).json({
        success: false,
        error: 'app_name es requerido'
      });
    }

    // Verificar si la aplicación ya existe
    const existingApp = applications.find(a => a.app_name === app_name);
    if (existingApp) {
      return res.status(409).json({
        success: false,
        error: 'El nombre de la aplicación ya existe'
      });
    }

    // Generar app_key
    const app_key = `app_${app_name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;
    const app_secret = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    // Crear aplicación
    const newApp = {
      app_id: nextAppId++,
      app_name,
      app_key,
      app_secret,
      description,
      is_active: true,
      created_at: new Date().toISOString()
    };

    applications.push(newApp);
    saveData();

    res.status(201).json({
      success: true,
      data: newApp,
      message: 'Aplicación creada exitosamente'
    });

  } catch (error) {
    console.error('Error creando aplicación:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// ===== GESTIÓN DE ROLES =====
app.get('/api/roles', (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        roles: roles,
        total: roles.length
      }
    });
  } catch (error) {
    console.error('Error obteniendo roles:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.get('/api/roles/permissions/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userPermissions = permissions.filter(p => p.user_id == userId);
    
    res.json({
      success: true,
      data: {
        permissions: userPermissions
      }
    });
  } catch (error) {
    console.error('Error obteniendo permisos del usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.get('/api/roles/stats', (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        total_roles: roles.length,
        total_permissions: permissions.length,
        users_with_roles: [...new Set(permissions.map(p => p.user_id))].length
      }
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas de roles:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// Endpoint para probar permisos
app.post('/api/test-permission', (req, res) => {
  try {
    const { user_id, table, action, environment } = req.body;
    
    if (!user_id || !table || !action || !environment) {
      return res.status(400).json({
        success: false,
        error: 'user_id, table, action y environment son requeridos'
      });
    }

    const hasPermission = checkPermission(user_id, table, action, environment);
    const user = users.find(u => u.user_id == user_id);

    res.json({
      success: true,
      data: {
        hasPermission,
        user: {
          user_id: user.user_id,
          username: user.username,
          role: user.role
        },
        test: {
          table,
          action,
          environment
        }
      }
    });
  } catch (error) {
    console.error('Error probando permisos:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// ===== ESTADÍSTICAS GENERALES =====
app.get('/api/stats', (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        total_users: users.length,
        total_apps: applications.filter(app => app.is_active).length,
        total_permissions: permissions.length,
        active_sessions: 1 // Simplificado
      }
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint no encontrado'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Simple User Management Server (Memory) running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 API Documentation: http://localhost:${PORT}/`);
  console.log(`💾 Using in-memory storage (no database required)`);
});

// Manejo de errores no capturados
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Manejo de señales de terminación
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});
