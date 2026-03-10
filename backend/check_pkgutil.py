import pkgutil, sys, inspect
print('pkgutil module:', pkgutil)
print('pkgutil file:', getattr(pkgutil, '__file__', None))
print('has get_loader:', hasattr(pkgutil, 'get_loader'))
print('dir get*:', [n for n in dir(pkgutil) if n.startswith('get')])
print('\nsys.path sample (first 10):')
for i,p in enumerate(sys.path[:10]):
    print(i, p)
print('\nFiles in project root:')
import os
for name in os.listdir('.'):
    if 'pkgutil' in name.lower():
        print('  ', name)
