class Logger {
  static logTable(title, data) {
    console.log('\n' + '='.repeat(60));
    console.log(`📊 ${title}`);
    console.log('='.repeat(60));
    
    if (Array.isArray(data)) {
      if (data.length === 0) {
        console.log('   No data available');
      } else {
        data.forEach((item, index) => {
          console.log(`   ${index + 1}.`, JSON.stringify(item, null, 2));
        });
      }
    } else if (typeof data === 'object') {
      Object.entries(data).forEach(([key, value]) => {
        console.log(`   ${key}:`, value);
      });
    } else {
      console.log(data);
    }
    console.log('='.repeat(60) + '\n');
  }

  static logSuccess(message, data = null) {
    console.log('✅', message);
    if (data) {
      console.log('   Data:', JSON.stringify(data, null, 2));
    }
  }

  static logError(message, error = null) {
    console.log('❌', message);
    if (error) {
      console.log('   Error:', error.message || error);
      if (error.stack) {
        console.log('   Stack:', error.stack);
      }
    }
  }

  static logWarning(message, data = null) {
    console.log('⚠️', message);
    if (data) {
      console.log('   Data:', JSON.stringify(data, null, 2));
    }
  }

  static logInfo(message, data = null) {
    console.log('ℹ️', message);
    if (data) {
      console.log('   Data:', JSON.stringify(data, null, 2));
    }
  }

  static logRequest(method, url, status, duration = null) {
    const statusText = status >= 400 ? `❌ ${status}` : status >= 300 ? `⚠️ ${status}` : `✅ ${status}`;
    const durationText = duration ? ` (${duration}ms)` : '';
    console.log(`${method.padEnd(6)} ${statusText} ${url}${durationText}`);
  }

  static logDatabase(operation, table, data = null) {
    console.log('🗄️', `${operation} on ${table}`);
    if (data) {
      console.log('   Data:', JSON.stringify(data, null, 2));
    }
  }

  static logSocket(event, socketId, data = null) {
    console.log('🔌', `${event} - Socket: ${socketId}`);
    if (data) {
      console.log('   Data:', JSON.stringify(data, null, 2));
    }
  }
}

module.exports = Logger;
