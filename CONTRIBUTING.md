# Contributing to Brethren HQ

Thank you for your interest in contributing to Brethren HQ! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)

## Code of Conduct

This project adheres to the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

1. Fork the repository on GitHub
2. Clone your fork locally
3. Set up the development environment (see below)
4. Create a branch for your changes
5. Make your changes
6. Test your changes
7. Submit a pull request

## Development Setup

### Prerequisites

- Node.js 18+ (for frontend)
- Python 3.14+ (for backend)
- Git

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The backend runs at `http://localhost:8000`.

### Environment Variables

Copy `.env.example` to `.env` in the `backend/` directory and fill in the required values. See the README for details on obtaining API keys for:

- GitHub OAuth
- Google OAuth
- Figma OAuth

## How to Contribute

### Bug Reports

- Use the GitHub Issues page
- Include steps to reproduce the bug
- Include your environment (OS, browser, Python version, Node version)
- Include any error messages or console output

### Feature Requests

- Use the GitHub Issues page
- Describe the feature and its use case
- Explain why it would be valuable

### Code Contributions

- Look for issues labeled `good first issue` or `help wanted`
- Comment on the issue to let others know you're working on it
- Follow the coding standards below

## Pull Request Process

1. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following the coding standards

3. **Test your changes**:
   - Frontend: `npm run build` (no errors)
   - Backend: `python manage.py check`

4. **Commit with a clear message**:
   ```bash
   git commit -m "feat: add new feature description"
   ```

5. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Open a Pull Request** against `main`

### Commit Message Format

We use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — New feature
- `fix:` — Bug fix
- `docs:` — Documentation changes
- `style:` — Code style changes (formatting, etc.)
- `refactor:` — Code refactoring
- `test:` — Adding or updating tests
- `chore:` — Maintenance tasks

Examples:
```
feat: add dark mode toggle
fix: resolve login redirect issue
docs: update API documentation
```

## Coding Standards

### Frontend (React + Tailwind)

- Use functional components with hooks
- Use Tailwind CSS for styling (no CSS files unless necessary)
- Use the existing component library in `src/components/ui/`
- Keep components small and focused
- Use TypeScript-style prop validation where applicable

### Backend (Django + DRF)

- Follow PEP 8 for Python code
- Use Django REST Framework conventions
- Write docstrings for models and views
- Use migrations for database changes
- Keep views thin — business logic belongs in services or models

### General

- No hardcoded secrets or API keys
- No `console.log` or `print` statements in production code
- Remove unused imports
- Use meaningful variable and function names

## Questions?

If you have questions about contributing, feel free to open an issue or reach out to the maintainers.

Thank you for contributing to Brethren HQ!
