tasks = {
    'A': {'name': 'Requirements Elicitation & Field Surveys', 'pred': [], 'a': 2, 'm': 3, 'b': 4},
    'B': {'name': 'System Architecture & UML Modeling', 'pred': ['A'], 'a': 1, 'm': 2, 'b': 3},
    'C': {'name': 'Relational Database Design (9 Tables)', 'pred': ['B'], 'a': 1, 'm': 2, 'b': 3},
    'D': {'name': 'Frontend Dashboard & Mobile POS UI', 'pred': ['C'], 'a': 3, 'm': 4, 'b': 5},
    'E': {'name': 'Backend REST API & GPS Telemetry', 'pred': ['C'], 'a': 4, 'm': 6, 'b': 8},
    'F': {'name': 'Leaflet Map & Spatial Quadrant Engine', 'pred': ['E'], 'a': 2, 'm': 3, 'b': 4},
    'G': {'name': '3-Day Moving Average & Forecasting', 'pred': ['E'], 'a': 3, 'm': 4, 'b': 5},
    'H': {'name': 'Full System Integration & Middleware', 'pred': ['D', 'F', 'G'], 'a': 1, 'm': 2, 'b': 3},
    'I': {'name': 'Alpha/Beta Testing & QA Evaluation', 'pred': ['H'], 'a': 2, 'm': 3, 'b': 4},
    'J': {'name': 'Cloud VPS Deployment & Final Defense', 'pred': ['I'], 'a': 1, 'm': 2, 'b': 3},
}

for k, v in tasks.items():
    v['TE'] = int((v['a'] + 4 * v['m'] + v['b']) / 6)

# Forward pass
for k, v in tasks.items():
    if not v['pred']:
        v['ES'] = 0
    else:
        v['ES'] = max(tasks[p]['EF'] for p in v['pred'])
    v['EF'] = v['ES'] + v['TE']

# Backward pass
total_duration = max(v['EF'] for v in tasks.values())
for k in reversed(list(tasks.keys())):
    v = tasks[k]
    successors = [sk for sk, sv in tasks.items() if k in sv['pred']]
    if not successors:
        v['LF'] = total_duration
    else:
        v['LF'] = min(tasks[s]['LS'] for s in successors)
    v['LS'] = v['LF'] - v['TE']
    v['slack'] = v['LS'] - v['ES']
    v['critical'] = (v['slack'] == 0)

print(f"================================================================================")
print(f"CARLOS HILADO MEMORIAL STATE UNIVERSITY - PERT CPM INTEGER SCHEDULE (NO DECIMALS)")
print(f"================================================================================")
for k, v in tasks.items():
    crit = 'CRITICAL' if v['critical'] else f"Non-Crit (Slack={v['slack']} wks)"
    print(f"Task {k}: a={v['a']}, m={v['m']}, b={v['b']} => TE={v['TE']} wks | ES={v['ES']}, EF={v['EF']} | LS={v['LS']}, LF={v['LF']} | Slack={v['slack']} wks | [{crit}]")

print(f"================================================================================")
print(f"Total Critical Path Duration: {total_duration} weeks (Aligned with 24-week Gantt Chart)")
print(f"Critical Path Sequence: A -> B -> C -> E -> G -> H -> I -> J")
print(f"Non-Critical Activities: Task D (Slack: 6 wks), Task F (Slack: 1 wk)")
print(f"================================================================================")
