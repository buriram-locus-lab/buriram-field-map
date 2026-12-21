# Item 20 portraits (story-cands)

Source: the researcher's Canva slide "Group 2" exported as SVG (นายวิชัย วิศวกรโยธา on the left, นายสมพงษ์ อดีตนายก อบต. on the right).

1. `python3 vec.py Group2.svg vec.svg`: each embedded PNG in the export is a plain linear gradient; it is rebuilt as a vector `linearGradient` (792 KB → 95 KB, no visible change).
2. `python3 split.py` (reads `vec.svg`): splits the two characters, keeps only the defs each one uses, wraps moving parts in `g-hd` (head), `g-ar` (folded arms), `g-ch` (chest), `g-fa` (forearms), `g-hn` (hands), `g-bd` (still), and writes `assets/story-cands.js`.
   Part indices were read from a contact sheet of the export's top-level groups. Box clip-paths around a curved clip are dropped on animated parts (Chrome drew their edge as a hairline on a composited layer).

The survey shows each picture above its candidate's column; set B swaps the columns, so the pictures move with their candidates.
