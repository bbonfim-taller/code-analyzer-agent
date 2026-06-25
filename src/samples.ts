export interface SampleCode {
  name: string;
  language: string;
  description: string;
  code: string;
}

export const SAMPLE_CODES: SampleCode[] = [
  {
    name: "Python (SQL Injection & Insecure Debug)",
    language: "python",
    description: "A Flask route vulnerable to SQL Injection, connection leaks, and insecure production settings.",
    code: `from flask import Flask, request, jsonify
import sqlite3

app = Flask(__name__)

@app.route('/users')
def get_users():
    user_id = request.args.get('id')
    
    # SECURITY ISSUE: Direct string concatenation into SQL query permits SQL Injection!
    # Use parameterized query cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    conn = sqlite3.connect('database.db')
    cursor = conn.cursor()
    
    query = "SELECT * FROM users WHERE id = '%s'" % user_id
    cursor.execute(query)
    rows = cursor.fetchall()
    
    # PERFORMANCE ISSUE: Opening/closing SQLite connection on every single request.
    # We should reuse connections or utilize connection pooling.
    conn.close()
    
    return jsonify(rows)

if __name__ == '__main__':
    # SECURITY ISSUE: Running with debug=True in production is extremely dangerous.
    app.run(debug=True, port=5000)
`
  },
  {
    name: "JavaScript (N^2 Loop & Global Variable)",
    language: "javascript",
    description: "Quadratic time complexity algorithm with an implicit global variable and legacy var keyword usages.",
    code: `function findDuplicatesAndSum(arr) {
  // PERFORMANCE ISSUE: O(N^2) time complexity due to nested loop checks.
  // We can optimize this to O(N) by using a Set or Hash Map.
  // BUG: Missing let/const keywords makes 'duplicates' a global leak in non-strict mode!
  duplicates = [];
  
  for (var i = 0; i < arr.length; i++) {
    for (var j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j]) {
        if (duplicates.indexOf(arr[i]) === -1) {
          duplicates.push(arr[i]);
        }
      }
    }
  }
  
  // STYLE: Using legacy 'var' keyword instead of block-scoped 'let' or 'const'.
  var sum = 0;
  for (var k = 0; k < duplicates.length; k++) {
    sum += duplicates[k];
  }
  
  return {
    duplicates: duplicates,
    sum: sum
  };
}

// Example usage that runs slow on large inputs
const testInput = Array.from({ length: 5000 }, () => Math.floor(Math.random() * 200));
console.log(findDuplicatesAndSum(testInput));
`
  },
  {
    name: "TypeScript (Null Pointer & Unawaited Promise)",
    language: "typescript",
    description: "Unsafe any type cast, potential null pointer crashes, and unawaited async promise bug.",
    code: `interface UserData {
  id: string;
  name: string;
  settings?: {
    theme: string;
  };
}

class UserService {
  private cache: any = {}; // STYLE: Using 'any' type bypasses compiler protections.

  // BUG: Potential null pointer when retrieving nested theme without checks.
  public getUserTheme(user: UserData | null): string {
    const u = user as any; // Unsafe cast
    return u.settings.theme; // Crashes if user is null or settings is undefined
  }

  // BUG: checkLocalStatus is an async function returning Promise<boolean>,
  // but it is called synchronously without an await! Thus, 'isLocal' is always truthy (a Promise).
  public async syncUser(user: UserData) {
    const isLocal = this.checkLocalStatus(user.id);
    if (isLocal) {
      console.log("User is local, skipping remote synchronization.");
    }
  }

  private async checkLocalStatus(id: string): Promise<boolean> {
    // Mimics network request
    return id.startsWith("local_");
  }
}
`
  },
  {
    name: "SQL (Full Table Scan Wildcard)",
    language: "sql",
    description: "An inefficient query utilizing leading wildcards and function-wrapped joins that bypass indexes.",
    code: `-- PERFORMANCE ISSUE: Avoid 'SELECT *' as it forces unnecessary disk I/O and network payload sizes.
SELECT * 
FROM orders o
-- PERFORMANCE: Joining tables on function transformations disables standard B-Tree index utilization.
JOIN customers c ON LOWER(o.customer_email) = LOWER(c.email)
-- PERFORMANCE: Leading wildcards (%PENDING%) require a slow full-table scan on every query.
WHERE o.status LIKE '%PENDING%'
  AND o.created_at >= '2026-01-01'
ORDER BY o.id DESC;
`
  }
];
