# SDLC Critical Path Analyzer 🚀

A modern web application for computing Critical Path Method (CPM) in project management. Visualize project timelines with an interactive Gantt chart and identify critical tasks.

## Features

✨ **Interactive UI**
- Beautiful gradient-based modern design
- Add tasks with custom durations
- Define task dependencies
- Real-time Gantt chart visualization

🎯 **CPM Calculation**
- Automatic critical path computation
- Identifies tasks with zero slack
- Shows EST (Earliest Start Time), EFT (Earliest Finish Time)
- Displays LST, LFT, and slack values

📊 **Visualization**
- Color-coded task bars (Red = Critical, Teal = Normal)
- Visual timeline display
- Critical path highlighting
- Professional legend

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Apollo Server
- **Database**: MySQL (Optional)
- **Algorithm**: Critical Path Method (CPM)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/sdlc-critical-path.git
cd sdlc-critical-path
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
node backend/server.js
```

4. Open in browser:
```
http://localhost:4000/frontend/index.html
```

## Usage

1. **Add Tasks**: Enter task name and duration (in days)
2. **Add Dependencies**: Select which task depends on which
3. **Compute CPM**: Click "Compute CPM & Show Path"
4. **View Results**: 
   - Critical Path shows the sequence of critical tasks
   - Gantt Chart visualizes all tasks on a timeline
   - Critical tasks appear in red, normal tasks in teal

## Project Structure

```
sdlc/
├── frontend/
│   ├── index.html       # Main UI
│   ├── app.js           # Frontend logic
│   └── style.css        # Styling
├── backend/
│   ├── server.js        # Express/Apollo server
│   ├── schema.js        # GraphQL schema
│   └── cpmAlgorithm.js  # CPM computation
├── package.json         # Dependencies
└── README.md            # This file
```

## Algorithm Details

The CPM implementation:
1. **Forward Pass**: Calculates EST and EFT for all tasks
2. **Backward Pass**: Calculates LST and LFT from the end
3. **Slack Calculation**: Identifies tasks with zero slack
4. **Path Finding**: Traces the critical path through the network

## Author

Created with ❤️ for project management

## License

MIT License
