// PR Preflight Checklist - Main Script

document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('preflightForm');
  const runCheckBtn = document.getElementById('runCheck');
  const resultsDiv = document.getElementById('results');

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Hide any previous results
    resultsDiv.classList.remove('show', 'success', 'error', 'warning');
    resultsDiv.style.display = 'none';
    resultsDiv.innerHTML = '';

    // Get form values
    const branchName = document.getElementById('gitBranch').value.trim();
    const prTitle = document.getElementById('prTitle').value.trim();
    const issueNumber = document.getElementById('issueNumber').value.trim();
    const prTemplate = document.getElementById('prTemplate').value.trim();

    // Validate required fields
    if (!branchName) {
      showResults('error', 'Please enter a Git branch name');
      return;
    }

    if (!prTitle) {
      showResults('error', 'Please enter a PR title');
      return;
    }

    let issues = [];
    let warnings = [];

    // Check 1: Branch name shouldn't be 'main' or 'master' for feature branches
    const lowerBranch = branchName.toLowerCase();
    if (lowerBranch === 'main' || lowerBranch === 'master') {
      issues.push('⚠️ Avoid committing directly on main/master branch. Create a feature branch instead.');
    }

    // Check 2: PR title should not be vague
    if (prTitle.length < 10) {
      issues.push('⚠️ PR title is very short. Make it descriptive so reviewers know what the PR is about.');
    }

    // Check for common vague words
    const vagueWords = ['fix', 'update', 'change', 'stuff', 'things', 'work'];
    const lowerTitle = prTitle.toLowerCase();
    const foundVague = vagueWords.some(word => lowerTitle.includes(word));
    if (foundVague && prTitle.length < 50) {
      issues.push('⚠️ PR title uses vague language. Be specific about what changed.');
    }

    // Check 3: Issue number format (if provided)
    if (issueNumber) {
      if (!issueNumber.startsWith('#')) {
        warnings.push('⚠️ Issue number should start with # (e.g., #123)');
      } else if (issueNumber.length < 3) {
        warnings.push('⚠️ Issue number seems incomplete');
      }
    }

    // Check 4: PR template analysis (if provided)
    if (prTemplate) {
      const templateLength = prTemplate.length;
      
      if (templateLength < 100) {
        warnings.push('⚠️ PR template seems very short. Make sure it includes essential sections.');
      }

      // Check for common template sections
      const templateLower = prTemplate.toLowerCase();
      const commonSections = ['description', 'changes', 'type', 'test', 'checklist'];
      const foundSections = commonSections.filter(section => templateLower.includes(section));
      
      if (foundSections.length < 3) {
        warnings.push('⚠️ PR template might be missing common sections like description, changes, or checklist items.');
      }
    } else {
      warnings.push('⚠️ No PR template provided. Consider pasting your repository\'s PR template or CONTRIBUTING.md for more accurate checks.');
    }

    // Check 5: Branch name format
    if (!lowerBranch.startsWith('feature/') && !lowerBranch.startsWith('bugfix/') && !lowerBranch.startsWith('hotfix/')) {
      warnings.push('ℹ️ Branch name doesn\'t follow conventional naming. Consider using feature/, bugfix/, or hotfix/ prefixes.');
    }

    // Display results
    if (issues.length > 0 || warnings.length > 0) {
      showResults('warning', issues, warnings);
    } else {
      showResults('success', '✅ All checks passed! Your PR looks good to go.');
    }
  });

  function showResults(type, ...messages) {
    resultsDiv.classList.add(type);
    resultsDiv.classList.add('show');
    resultsDiv.style.display = 'block';
    
    let html = `<h3>${type === 'success' ? 'Preflight Check Results' : 'Issues Found'}</h3>`;
    
    if (Array.isArray(messages[0])) {
      const issues = messages[0];
      html += '<ul>';
      issues.forEach(issue => {
        html += `<li>${issue}</li>`;
      });
      html += '</ul>';
    } else {
      html += `<p>${messages[0]}</p>`;
    }
    
    resultsDiv.innerHTML = html;
  }
});