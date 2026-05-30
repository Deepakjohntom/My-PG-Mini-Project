import sys
import os
sys.path.append(os.getcwd())

try:
    import smart_parking_backend.locations
    print("Import successful")
except Exception as e:
    import traceback
    traceback.print_exc()
