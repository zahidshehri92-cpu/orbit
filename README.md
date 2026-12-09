# Orbit — 3D Interactive React Native & AI App

Orbit is an interactive 3D-style React Native mobile application built with Expo, Zustand, and React Three Fiber where AI commands directly control the 3D scene, orb layout, focus state, motion, and theme instead of acting as a separate chat window.

## Features
- Interactive 3D orbs with smooth animations, focus/unfocus states, and touch gestures
- Context-aware AI tool execution (`spawn_orb`, `focus_orb`, `set_theme`, `set_scene_motion`, `arrange_orbs`, `remove_orb`)
- Persistent scene and user habit state via Zustand
- Offline fallback parser (`offlineParse`) so core interactions continue even without server connectivity

## Tech Stack
- **Framework:** React Native & Expo
- **3D & Gestures:** React Three Fiber & Gesture/Touch interactions
- **State Management:** Zustand
- **AI Layer:** Context builder (`buildContext`), tool executor, client API (`askAI`), and offline fallback (`offlineParse`)

## Setup & Run
1. Install dependencies:
   ```bash
   yarn install
