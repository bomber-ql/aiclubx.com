from setuptools import setup

APP = ['image_converter.py']
DATA_FILES = ['icon.ico', 'icon.png']
OPTIONS = {
    'argv_emulation': False,
    'packages': ['PyQt6', 'PIL', 'cairosvg'],
    'plist': {
        'CFBundleName': 'Image2JPG',
        'CFBundleDisplayName': 'Image2JPG',
        'CFBundleIdentifier': 'com.myapp.image2jpg',
        'CFBundleVersion': '1.0.0',
        'CFBundleShortVersionString': '1.0.0',
        'NSHumanReadableCopyright': 'Copyright © 2024',
        'CFBundleIconFile': 'icon.icns',
    },
    'iconfile': 'icon.icns',
}

setup(
    app=APP,
    data_files=DATA_FILES,
    options={'py2app': OPTIONS},
    setup_requires=['py2app'],
) 