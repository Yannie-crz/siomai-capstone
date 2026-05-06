import os
import re

def remove_duplicate_dark_classes(text):
    """Remove duplicate and conflicting dark: classes"""
    # Pattern to find className attributes
    pattern = r'className=(?:\{`[^`]+`\}|"[^"]+")'
    
    def clean_classes(match):
        content = match.group(0)
        
        # Extract just the class string
        if content.startswith('className={`'):
            classes_part = content[13:-3]  # Remove className={` and `}
        elif content.startswith('className="'):
            classes_part = content[12:-2]  # Remove className=" and "
        else:
            return content
        
        # Split by spaces and rebuild
        classes = classes_part.split()
        seen = {}
        cleaned = []
        
        for cls in classes:
            # Extract the base + variant (e.g., "dark:bg-slate-900" -> "dark:bg-slate")
            if cls.startswith('dark:'):
                # For dark: classes, keep only one variant per property
                base = cls.split('-')[0] + '-' + cls.split('-')[1]  # e.g., "dark:bg"
                if base not in seen:
                    seen[base] = cls
                    cleaned.append(cls)
            else:
                # For non-dark classes, remove duplicates normally
                if cls not in seen:
                    seen[cls] = cls
                    cleaned.append(cls)
        
        # Rebuild
        result = ' '.join(cleaned)
        if content.startswith('className={`'):
            return f'className={{`{result}`}}'
        else:
            return f'className="{result}"'
    
    return re.sub(pattern, clean_classes, text)

# Fix all tsx files
for root, dirs, files in os.walk('.'):
    for file in files:
        if file.endswith('.tsx'):
            filepath = os.path.join(root, file)
            try:
                with open(filepath, 'r') as f:
                    content = f.read()
                
                # Apply fixes
                fixed = remove_duplicate_dark_classes(content)
                
                # Only write if changed
                if fixed != content:
                    with open(filepath, 'w') as f:
                        f.write(fixed)
                    print(f"✓ Cleaned {filepath}")
            except Exception as e:
                print(f"✗ Error processing {filepath}: {e}")

print("\nDone!")
