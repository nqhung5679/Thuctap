/**
 * Mock Resource Service
 * Provides fake data for node resources until backend API is ready
 */

export interface Resource {
  id: string
  title: string
  type: 'course' | 'article' | 'video' | 'demo' | 'roadmap'
  url: string
}

export interface NodeResources {
  nodeKey: string
  resources: Resource[]
}

/**
 * Generate mock resources for a node based on its key/name
 * This creates deterministic but varied data for different nodes
 * Resources are tailored for Data Science with Python roadmap
 */
export function getMockResources(nodeKey: string, nodeName?: string): Resource[] {
  const nodeNameLower = (nodeName || '').toLowerCase()
  
  // Data Science specific resources based on node name
  const dataScienceResources: Record<string, Resource[]> = {
    // Python basics
    'python': [
      { id: `${nodeKey}-1`, title: 'Python Official Tutorial', type: 'article', url: 'https://docs.python.org/3/tutorial/' },
      { id: `${nodeKey}-2`, title: 'Python for Data Science - FreeCodeCamp', type: 'course', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/' },
      { id: `${nodeKey}-3`, title: 'Python Crash Course - YouTube', type: 'video', url: 'https://www.youtube.com/results?search_query=python+crash+course' },
      { id: `${nodeKey}-4`, title: 'Python Playground', type: 'demo', url: 'https://www.python.org/about/gettingstarted/' },
    ],
    // Data analysis
    'data': [
      { id: `${nodeKey}-1`, title: 'Pandas Documentation', type: 'article', url: 'https://pandas.pydata.org/docs/' },
      { id: `${nodeKey}-2`, title: 'Data Analysis with Python - Coursera', type: 'course', url: 'https://www.coursera.org/learn/data-analysis-with-python' },
      { id: `${nodeKey}-3`, title: 'NumPy Tutorial', type: 'video', url: 'https://www.youtube.com/results?search_query=numpy+tutorial' },
      { id: `${nodeKey}-4`, title: 'Kaggle Learn - Pandas', type: 'course', url: 'https://www.kaggle.com/learn/pandas' },
    ],
    // Machine learning
    'machine': [
      { id: `${nodeKey}-1`, title: 'Scikit-learn Documentation', type: 'article', url: 'https://scikit-learn.org/stable/' },
      { id: `${nodeKey}-2`, title: 'Machine Learning with Python - IBM', type: 'course', url: 'https://www.coursera.org/learn/machine-learning-with-python' },
      { id: `${nodeKey}-3`, title: 'ML Crash Course - Google', type: 'course', url: 'https://developers.google.com/machine-learning/crash-course' },
      { id: `${nodeKey}-4`, title: 'TensorFlow Tutorials', type: 'video', url: 'https://www.tensorflow.org/tutorials' },
    ],
    // Visualization
    'visualization': [
      { id: `${nodeKey}-1`, title: 'Matplotlib Gallery', type: 'demo', url: 'https://matplotlib.org/stable/gallery/index.html' },
      { id: `${nodeKey}-2`, title: 'Seaborn Tutorial', type: 'article', url: 'https://seaborn.pydata.org/tutorial.html' },
      { id: `${nodeKey}-3`, title: 'Plotly Python', type: 'demo', url: 'https://plotly.com/python/' },
      { id: `${nodeKey}-4`, title: 'Data Visualization Guide', type: 'article', url: 'https://www.dataquest.io/blog/data-visualization-python/' },
    ],
    // Statistics
    'statistics': [
      { id: `${nodeKey}-1`, title: 'Statistics with Python - FreeCodeCamp', type: 'course', url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/' },
      { id: `${nodeKey}-2`, title: 'Statsmodels Documentation', type: 'article', url: 'https://www.statsmodels.org/stable/index.html' },
      { id: `${nodeKey}-3`, title: 'Statistical Thinking - Coursera', type: 'course', url: 'https://www.coursera.org/learn/statistical-thinking' },
    ],
  }

  // Try to match node name with predefined resources
  for (const [keyword, resources] of Object.entries(dataScienceResources)) {
    if (nodeNameLower.includes(keyword)) {
      return resources
    }
  }

  // Default resources for Data Science topics
  const hash = nodeKey.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const seed = hash % 10

  const defaultResources: Resource[] = [
    {
      id: `${nodeKey}-1`,
      title: 'Python Data Science Handbook',
      type: 'article',
      url: 'https://jakevdp.github.io/PythonDataScienceHandbook/',
    },
    {
      id: `${nodeKey}-2`,
      title: 'Data Science Course - Kaggle',
      type: 'course',
      url: 'https://www.kaggle.com/learn',
    },
    {
      id: `${nodeKey}-3`,
      title: 'Data Science Tutorial - YouTube',
      type: 'video',
      url: 'https://www.youtube.com/results?search_query=data+science+python',
    },
  ]

  const additionalResources: Resource[] = []

  if (seed % 2 === 0) {
    additionalResources.push({
      id: `${nodeKey}-4`,
      title: 'Jupyter Notebook Examples',
      type: 'demo',
      url: 'https://github.com/jupyter/notebook',
    })
  }

  if (seed % 3 === 0) {
    additionalResources.push({
      id: `${nodeKey}-5`,
      title: 'DataCamp Python Course',
      type: 'course',
      url: 'https://www.datacamp.com/courses/intro-to-python-for-data-science',
    })
  }

  if (seed % 4 === 0) {
    additionalResources.push({
      id: `${nodeKey}-6`,
      title: 'Real Python Tutorials',
      type: 'article',
      url: 'https://realpython.com/',
    })
  }

  return [...defaultResources, ...additionalResources]
}

/**
 * Simulate API call to get resources for a node
 * Returns a promise that resolves with mock data
 */
export async function getNodeResources(nodeKey: string, nodeName?: string): Promise<Resource[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300))

  return getMockResources(nodeKey, nodeName)
}

