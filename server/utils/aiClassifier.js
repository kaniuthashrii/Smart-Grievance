/**
 * AI-like Rule-Based Classifier
 * Analyzes complaint text and auto-assigns category, priority, and department
 */

// Keyword maps for classification
const categoryKeywords = {
  Technical: [
    'error', 'bug', 'system', 'software', 'hardware', 'network',
    'server', 'database', 'crash', 'login', 'password', 'website',
    'app', 'application', 'computer', 'internet', 'wifi', 'email',
    'download', 'upload', 'slow', 'loading', 'update', 'install',
    'virus', 'malware', 'hack', 'security', 'backup', 'data',
    'code', 'programming', 'api', 'interface', 'screen', 'display',
    'printer', 'device', 'mobile', 'laptop', 'desktop', 'monitor',
  ],
  Administrative: [
    'staff', 'management', 'office', 'administration', 'policy',
    'procedure', 'document', 'form', 'approval', 'permission',
    'schedule', 'meeting', 'deadline', 'report', 'compliance',
    'regulation', 'rule', 'guideline', 'protocol', 'process',
    'department', 'supervisor', 'manager', 'director', 'head',
    'certificate', 'registration', 'enrollment', 'admission',
    'transfer', 'leave', 'attendance', 'record', 'file',
    'communication', 'notice', 'announcement', 'circular',
  ],
  Urgent: [
    'urgent', 'immediately', 'emergency', 'critical', 'asap',
    'danger', 'hazard', 'risk', 'threat', 'safety', 'fire',
    'accident', 'injury', 'health', 'medical', 'ambulance',
    'police', 'violence', 'harassment', 'abuse', 'discrimination',
    'flood', 'earthquake', 'disaster', 'evacuation', 'lockdown',
    'shutdown', 'outage', 'breakdown', 'failure', 'collapse',
  ],
};

const priorityKeywords = {
  High: [
    'urgent', 'immediately', 'critical', 'emergency', 'asap',
    'danger', 'severe', 'serious', 'major', 'extreme',
    'unacceptable', 'terrible', 'worst', 'horrible', 'crisis',
    'life-threatening', 'hazardous', 'unsafe', 'broken',
  ],
  Medium: [
    'important', 'soon', 'moderate', 'concern', 'issue',
    'problem', 'trouble', 'difficulty', 'inconvenience',
    'delay', 'pending', 'waiting', 'need', 'require',
    'attention', 'review', 'check', 'fix', 'resolve',
  ],
  Low: [
    'minor', 'small', 'slight', 'suggestion', 'feedback',
    'improvement', 'enhancement', 'request', 'inquiry',
    'question', 'information', 'clarification', 'general',
    'routine', 'normal', 'regular', 'standard', 'basic',
  ],
};

const departmentMap = {
  Technical: 'IT Department',
  Administrative: 'Administration',
  Urgent: 'Emergency Response',
};

/**
 * Count keyword matches in text
 */
function countMatches(text, keywords) {
  let count = 0;
  for (const keyword of keywords) {
    // Use word boundary matching for accuracy
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches) {
      count += matches.length;
    }
  }
  return count;
}

/**
 * Classify a complaint based on its title and description
 * @param {string} title - Complaint title
 * @param {string} description - Complaint description
 * @returns {{ category: string, priority: string, department: string }}
 */
function classifyComplaint(title, description) {
  const text = `${title} ${description}`.toLowerCase();

  // ------ Category Classification ------
  const categoryScores = {};
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    categoryScores[category] = countMatches(text, keywords);
  }

  // Find category with highest score
  let detectedCategory = 'Technical'; // default
  let maxCategoryScore = 0;
  for (const [category, score] of Object.entries(categoryScores)) {
    if (score > maxCategoryScore) {
      maxCategoryScore = score;
      detectedCategory = category;
    }
  }

  // ------ Priority Classification ------
  const priorityScores = {};
  for (const [priority, keywords] of Object.entries(priorityKeywords)) {
    priorityScores[priority] = countMatches(text, keywords);
  }

  let detectedPriority = 'Medium'; // default
  let maxPriorityScore = 0;
  for (const [priority, score] of Object.entries(priorityScores)) {
    if (score > maxPriorityScore) {
      maxPriorityScore = score;
      detectedPriority = priority;
    }
  }

  // If category is Urgent, auto-boost priority to High
  if (detectedCategory === 'Urgent' && detectedPriority !== 'High') {
    detectedPriority = 'High';
  }

  // ------ Department Assignment ------
  const detectedDepartment = departmentMap[detectedCategory] || 'General';

  return {
    category: detectedCategory,
    priority: detectedPriority,
    department: detectedDepartment,
  };
}

module.exports = { classifyComplaint };
