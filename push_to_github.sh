#!/usr/bin/env bash
# Run this after creating your GitHub repo at https://github.com/new
# Replace <YOUR_GITHUB_URL> with your actual repo URL

REPO_URL="https://github.com/<your-username>/pulsewire-ai.git"

git remote add origin $REPO_URL

# Push all three branches
git push -u origin master
git push -u origin develop
git push -u origin feature/backend-core

echo "✅ All branches pushed!"
echo "Next: create a Pull Request from feature/backend-core → develop on GitHub"
