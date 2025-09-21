#!/usr/bin/env node

/**
 * Frontend Smoke Test Script
 * 
 * Starts the dev server (if not running) and performs basic health checks
 * to ensure the frontend is working correctly.
 */

import { spawn } from 'child_process'
import { promisify } from 'util'
import fetch from 'node-fetch'

const sleep = promisify(setTimeout)

// Configuration
const DEV_SERVER_URL = 'http://localhost:5173'
const DEV_SERVER_HEALTH_URL = `${DEV_SERVER_URL}/`
const MAX_RETRIES = 30
const RETRY_DELAY = 1000
const TIMEOUT = 5000

/**
 * Check if dev server is running
 */
async function checkDevServerHealth() {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT)
    
    const response = await fetch(DEV_SERVER_HEALTH_URL, {
      method: 'HEAD',
      signal: controller.signal
    })
    
    clearTimeout(timeoutId)
    return response.ok
  } catch (error) {
    return false
  }
}

/**
 * Wait for dev server to be ready
 */
async function waitForDevServer() {
  console.log('🔍 Waiting for dev server to be ready...')
  
  for (let i = 0; i < MAX_RETRIES; i++) {
    const isHealthy = await checkDevServerHealth()
    
    if (isHealthy) {
      console.log('✅ Dev server is ready!')
      return true
    }
    
    process.stdout.write('.')
    await sleep(RETRY_DELAY)
  }
  
  console.log('\n❌ Dev server failed to start within timeout')
  return false
}

/**
 * Fetch page content and check for expected DOM markers
 */
async function testPage(path, expectedMarkers) {
  const url = `${DEV_SERVER_URL}${path}`
  console.log(`🧪 Testing ${url}...`)
  
  try {
    const startTime = Date.now()
    
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT)
    
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'User-Agent': 'smoke-test/1.0.0'
      }
    })
    
    clearTimeout(timeoutId)
    
    const responseTime = Date.now() - startTime
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }
    
    const html = await response.text()
    
    // Check for expected markers
    const missingMarkers = expectedMarkers.filter(marker => !html.includes(marker))
    
    if (missingMarkers.length > 0) {
      throw new Error(`Missing expected DOM markers: ${missingMarkers.join(', ')}`)
    }
    
    // Basic HTML structure checks
    if (!html.includes('<html')) {
      throw new Error('Response does not appear to be valid HTML')
    }
    
    if (!html.includes('<div id="root"')) {
      throw new Error('Missing React root element')
    }
    
    console.log(`  ✅ ${path} - ${responseTime}ms - All markers found`)
    return { success: true, responseTime }
    
  } catch (error) {
    console.log(`  ❌ ${path} - ${error.message}`)
    return { success: false, error: error.message }
  }
}

/**
 * Run smoke tests
 */
async function runSmokeTests() {
  console.log('🚀 Frontend Smoke Test Starting...\n')
  
  // Wait for dev server
  const serverReady = await waitForDevServer()
  if (!serverReady) {
    process.exit(1)
  }
  
  console.log('\n📋 Running page tests...')
  
  // Test cases with expected DOM markers for each step
  const testCases = [
    {
      path: '/',
      expectedMarkers: [
        '<div id="root"',
        'data-testid=', // Should have some test markers
        // React should render the app
        '<div',
      ]
    }
  ]
  
  let passedTests = 0
  let totalResponseTime = 0
  
  // Run all test cases
  for (const testCase of testCases) {
    const result = await testPage(testCase.path, testCase.expectedMarkers)
    
    if (result.success) {
      passedTests++
      totalResponseTime += result.responseTime || 0
    }
  }
  
  const allPassed = passedTests === testCases.length
  const avgResponseTime = totalResponseTime / testCases.length
  
  console.log('\n📊 Smoke Test Results:')
  console.log(`  Tests: ${passedTests}/${testCases.length} passed`)
  console.log(`  Average Response Time: ${Math.round(avgResponseTime)}ms`)
  
  if (allPassed) {
    console.log('  Status: ✅ All tests passed!')
    process.exit(0)
  } else {
    console.log('  Status: ❌ Some tests failed!')
    process.exit(1)
  }
}

/**
 * Start dev server if not running
 */
async function startDevServerIfNeeded() {
  const isRunning = await checkDevServerHealth()
  
  if (isRunning) {
    console.log('✅ Dev server is already running')
    return null
  }
  
  console.log('🚀 Starting dev server...')
  
  const devServer = spawn('npm', ['run', 'dev'], {
    detached: false,
    stdio: ['ignore', 'pipe', 'pipe']
  })
  
  devServer.stdout.on('data', (data) => {
    const output = data.toString()
    if (output.includes('Local:')) {
      console.log('📡 Dev server started')
    }
  })
  
  devServer.stderr.on('data', (data) => {
    console.error('Dev server error:', data.toString())
  })
  
  devServer.on('error', (error) => {
    console.error('Failed to start dev server:', error)
    process.exit(1)
  })
  
  return devServer
}

/**
 * Main execution
 */
async function main() {
  try {
    const devServer = await startDevServerIfNeeded()
    
    // Run smoke tests
    await runSmokeTests()
    
    // Clean up dev server if we started it
    if (devServer) {
      console.log('🧹 Cleaning up dev server...')
      devServer.kill('SIGTERM')
      
      // Give it time to shut down gracefully
      setTimeout(() => {
        if (!devServer.killed) {
          devServer.kill('SIGKILL')
        }
      }, 5000)
    }
    
  } catch (error) {
    console.error('💥 Smoke test failed:', error.message)
    process.exit(1)
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Smoke test interrupted')
  process.exit(1)
})

process.on('SIGTERM', () => {
  console.log('\n🛑 Smoke test terminated')
  process.exit(1)
})

// Run if called directly
if (process.argv[1] === new URL(import.meta.url).pathname) {
  main()
}
