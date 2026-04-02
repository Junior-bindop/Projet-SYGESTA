@echo off
echo ==========================================
echo   LANCEMENT DE SYGESTA (BACKEND + FRONTEND)
echo ==========================================

:: Lancement du Backend Django dans une nouvelle fenetre
start cmd /k "cd Projet\APPLICATION && ..\env\Scripts\python.exe manage.py runserver"

echo Backend lance sur http://127.0.0.1:8000
echo.

:: Lancement du Frontend Vite dans une nouvelle fenetre
start cmd /k "cd frontend && npm run dev"

echo Frontend lance sur http://localhost:5173
echo.
echo Les deux serveurs sont en cours d'execution...
echo Appuyez sur une touche pour quitter ce script (les serveurs resteront ouverts).
pause
