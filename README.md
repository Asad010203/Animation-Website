# ROBIONIX Technologies - 3D Interactive Portfolio

An immersive 3D portfolio website for Robionix Technologies, inspired by Bruno Simon's famous portfolio. Navigate a futuristic robot vehicle through a tech-themed landscape to explore the company's services.

![Preview](preview.png)

## 🚀 Features

- **Interactive 3D Environment** - Navigate a driveable robot vehicle through a futuristic tech landscape
- **Physics-Based Movement** - Smooth vehicle controls with physics simulation
- **Dynamic Zones** - Drive to different areas to learn about Robionix services:
  - ERP Development (ERPNext Solutions)
  - KMES (Knitting Manufacturing Execution System)
  - Robotics & Automation
  - Computer Vision
  - Embedded Systems
  - VR-Based Projects
  - Contact Information
- **Beautiful Visual Effects** - Particles, glow effects, animated objects
- **Responsive UI** - Works on desktop and mobile devices
- **Loading Experience** - Animated loading screen with progress bar

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Vite** | Fast build tool and dev server |
| **React** | UI component framework |
| **Three.js** | 3D graphics library |
| **React Three Fiber** | React renderer for Three.js |
| **@react-three/drei** | Useful helpers and abstractions |
| **@react-three/rapier** | Physics engine |
| **Zustand** | State management |
| **GSAP** | Animations |

## 📦 Installation

```bash
# Navigate to project directory
cd robionix-3d

# Install dependencies
npm install

# Start development server
npm run dev
```

The site will be available at `http://localhost:3000`

## 🎮 Controls

| Key | Action |
|-----|--------|
| `W` / `↑` | Move forward |
| `S` / `↓` | Move backward |
| `A` / `←` | Turn left |
| `D` / `→` | Turn right |
| `SHIFT` | Boost speed |

## 📁 Project Structure

```
robionix-3d/
├── public/
│   └── fonts/           # Custom fonts
├── src/
│   ├── components/
│   │   ├── Camera/      # Camera controllers
│   │   ├── Effects/     # Visual effects (particles, etc.)
│   │   ├── UI/          # 2D UI overlays
│   │   ├── Vehicle/     # Player vehicle
│   │   └── World/       # 3D environment objects
│   ├── store/           # Zustand state management
│   ├── styles/          # CSS styles
│   ├── App.jsx          # Main app component
│   └── main.jsx         # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## 🎨 Customization

### Adding New Sections

Edit `src/store/useStore.js` to add new zones:

```javascript
sections: [
  {
    id: 'new-section',
    name: 'New Section',
    position: [x, y, z],  // 3D position
    title: 'Section Title',
    description: 'Section description...',
    features: ['Feature 1', 'Feature 2'],
    color: '#hexcolor'
  }
]
```

### Changing Colors

Update CSS variables in `src/styles/global.css`:

```css
:root {
  --primary: #00d4ff;
  --secondary: #7b2cbf;
  --accent: #ff6b35;
}
```

## 🚀 Production Build

```bash
# Create optimized build
npm run build

# Preview production build
npm run preview
```

The built files will be in the `dist/` directory.

## 🌐 Deployment

Deploy the `dist/` folder to any static hosting:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

## 📄 License

MIT License - Robionix Technologies

## 🔗 Links

- **Original Website**: [robionix.com](https://robionix.com)
- **Inspiration**: [bruno-simon.com](https://bruno-simon.com)
- **Three.js Journey**: [threejs-journey.com](https://threejs-journey.com)
