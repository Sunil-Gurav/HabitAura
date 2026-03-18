#!/bin/bash

# HabitSpark GitHub Upload Script
# This script helps you upload your project to GitHub

echo "🚀 HabitSpark GitHub Upload Script"
echo "=================================="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

echo "✅ Git is installed"
echo ""

# Initialize git if not already initialized
if [ ! -d .git ]; then
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git repository initialized"
else
    echo "✅ Git repository already initialized"
fi

echo ""

# Add all files
echo "📝 Adding all files to Git..."
git add .
echo "✅ Files added"
echo ""

# Commit changes
echo "💾 Committing changes..."
read -p "Enter commit message (or press Enter for default): " commit_message
if [ -z "$commit_message" ]; then
    commit_message="Updated HabitSpark with improved analytics and calendar features"
fi
git commit -m "$commit_message"
echo "✅ Changes committed"
echo ""

# Check if remote exists
if git remote | grep -q "origin"; then
    echo "✅ Remote 'origin' already exists"
    echo ""
    read -p "Do you want to push to existing remote? (y/n): " push_existing
    if [ "$push_existing" = "y" ]; then
        echo "🚀 Pushing to GitHub..."
        git push
        echo "✅ Successfully pushed to GitHub!"
    fi
else
    echo "🔗 Setting up GitHub remote..."
    echo ""
    read -p "Enter your GitHub username: " github_username
    read -p "Enter your repository name: " repo_name
    
    remote_url="https://github.com/$github_username/$repo_name.git"
    
    echo ""
    echo "Adding remote: $remote_url"
    git remote add origin "$remote_url"
    echo "✅ Remote added"
    echo ""
    
    echo "🚀 Pushing to GitHub..."
    git branch -M main
    git push -u origin main
    echo "✅ Successfully pushed to GitHub!"
fi

echo ""
echo "🎉 Done! Your project is now on GitHub!"
echo ""
echo "📝 Next steps:"
echo "1. Go to https://github.com/$github_username/$repo_name"
echo "2. Add a description and topics to your repository"
echo "3. Consider adding screenshots to the README"
echo "4. Share your project with others!"
echo ""
