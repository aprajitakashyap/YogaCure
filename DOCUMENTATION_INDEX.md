# YogaCure Documentation Index

Complete guide to all documentation files in the project.

## 📚 Essential Documentation

### 🚀 Getting Started
1. **[README.md](./README.md)** - Start here! Project overview, features, and quick start
2. **[SETUP_AND_RUN.md](./SETUP_AND_RUN.md)** - Complete setup instructions with troubleshooting
3. **[QUICK_PORTAL_REFERENCE.md](./QUICK_PORTAL_REFERENCE.md)** - Portal architecture and quick reference

### 🏗️ Architecture
- **Portal Separation**: Three independent portals (User, Admin, Trainer)
- **Port-Based Routing**: Each portal on dedicated port (5173, 5174, 5175)
- **Token Isolation**: Separate authentication per portal
- **Clean URLs**: No /admin or /trainer prefixes

### 🔧 Backend
- **[backend/BACKEND_DOCUMENTATION.md](./backend/BACKEND_DOCUMENTATION.md)** - Complete API documentation
- **[backend/YOGA_POSES_SETUP.md](./backend/YOGA_POSES_SETUP.md)** - Yoga poses API setup

### 🎨 Frontend
- **[frontend/PORTALS.md](./frontend/PORTALS.md)** - Multi-portal architecture details

## 📖 Documentation Structure

```
guideline-gateway-full/
├── README.md                          # Main project overview ⭐
├── SETUP_AND_RUN.md                   # Complete setup guide
├── QUICK_PORTAL_REFERENCE.md          # Portal quick reference
├── DOCUMENTATION_INDEX.md             # This file
├── CONTRIBUTING.md                    # Contribution guidelines
├── QA-Checklist.md                    # Quality assurance checklist
├── backend/
│   ├── BACKEND_DOCUMENTATION.md       # API documentation
│   └── YOGA_POSES_SETUP.md           # Yoga poses setup
└── frontend/
    └── PORTALS.md                     # Portal architecture
```

## 🎯 Quick Navigation

### For New Developers
1. Read [README.md](./README.md) for project overview
2. Follow [SETUP_AND_RUN.md](./SETUP_AND_RUN.md) for setup
3. Check [QUICK_PORTAL_REFERENCE.md](./QUICK_PORTAL_REFERENCE.md) for portal info
4. Review [backend/BACKEND_DOCUMENTATION.md](./backend/BACKEND_DOCUMENTATION.md) for API

### For Contributors
1. Read [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines
2. Check [QA-Checklist.md](../QA-Checklist.md) before submitting
3. Follow coding standards in documentation

### For Deployment
1. Review production sections in [SETUP_AND_RUN.md](./SETUP_AND_RUN.md)
2. Check security checklist in [README.md](./README.md)
3. Verify environment variables

## 🔑 Key Concepts

### Portal Architecture
- **User Portal (5173)**: Main user interface for regular users
- **Admin Portal (5174)**: Administrative dashboard for system management
- **Trainer Portal (5175)**: Trainer interface for client management

### Authentication
- JWT-based authentication
- Separate tokens per portal (sessionStorage)
- Role-based access control (user, trainer, admin)

### Features
- User approval system
- Email domain whitelist
- Demo payment system
- AI-powered routine generation
- Progress tracking
- Yoga pose library

## 📝 Documentation Standards

### File Naming
- Use UPPERCASE for main docs (README.md, SETUP_AND_RUN.md)
- Use descriptive names (QUICK_PORTAL_REFERENCE.md)
- Keep names concise but clear

### Content Structure
- Start with clear title and description
- Include table of contents for long docs
- Use emojis for visual navigation
- Provide code examples
- Include troubleshooting sections

### Maintenance
- Update docs when features change
- Keep version numbers current
- Remove outdated information
- Cross-reference related docs

## 🔄 Recent Changes

### Portal Separation (Latest)
- ✅ Removed redundant documentation files
- ✅ Consolidated portal information
- ✅ Updated README with portal architecture
- ✅ Created comprehensive portal reference
- ✅ Cleaned up documentation structure

### Files Removed
- ❌ PORTAL_SEPARATION_GUIDE.md (consolidated into QUICK_PORTAL_REFERENCE.md)
- ❌ PORTAL_FIX_SUMMARY.md (consolidated into QUICK_PORTAL_REFERENCE.md)
- ❌ QUICK_START.md (information in README.md)
- ❌ Duplicate SETUP_GUIDE.md (kept SETUP_AND_RUN.md)
- ❌ Duplicate QUICK_REFERENCE.md (kept QUICK_PORTAL_REFERENCE.md)

## 🎉 Documentation Status

**Status**: ✅ Up to date and consolidated  
**Last Updated**: December 2025  
**Version**: 2.0.0

All documentation is current and reflects the latest portal separation architecture.
