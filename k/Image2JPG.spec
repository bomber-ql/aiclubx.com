# -*- mode: python ; coding: utf-8 -*-

import os

# 准备数据文件列表
datas = [('icon.png', '.')]
if os.path.exists('icon.svg'):
    datas.append(('icon.svg', '.'))

a = Analysis(
    ['image_converter.py'],
    pathex=[],
    binaries=[],
    datas=datas,
    hiddenimports=[],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='Image2JPG',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=['icon.icns'],
)
coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name='Image2JPG',
)
app = BUNDLE(
    coll,
    name='Image2JPG.app',
    icon='icon.icns',
    bundle_identifier=None,
)
