export interface CodingTestCase {
  id: string;
  label: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
}

export interface CodingQuestion {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  company: string;
  description: string;
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  constraints: string[];
  starterCode: {
    cpp: string;
    java: string;
    python: string;
    javascript: string;
  };
  sampleTestCases: CodingTestCase[];
  totalHiddenTestCases: number;
}

export const MOCK_CODING_QUESTIONS: CodingQuestion[] = [
  {
    id: 1,
    title: '1. Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    category: 'Sliding Window & Hash Maps',
    company: 'Google',
    description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.

A substring is a contiguous non-empty sequence of characters within a string.

You must optimize your solution for $O(N)$ time complexity and avoid $O(N^2)$ brute-force sub-string scans.`,
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'The answer is "abc", with the length of 3.',
      },
      {
        input: 's = "bbbbb"',
        output: '1',
        explanation: 'The answer is "b", with the length of 1.',
      },
      {
        input: 's = "pwwkew"',
        output: '3',
        explanation: 'The answer is "wke", with the length of 3. Notice that "pwke" is a subsequence and not a substring.',
      },
    ],
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consists of English letters, digits, symbols, and spaces.',
      'Optimal Time Complexity: O(n)',
      'Auxiliary Space Complexity: O(min(m, n)) where m is alphabet size.',
    ],
    starterCode: {
      python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        # Optimal Sliding Window with Hash Map - O(N) Time
        last_seen = {}
        max_len = 0
        left = 0

        for right, char in enumerate(s):
            if char in last_seen and last_seen[char] >= left:
                left = last_seen[char] + 1
            last_seen[char] = right
            max_len = max(max_len, right - left + 1)

        return max_len
`,
      cpp: `#include <iostream>
#include <string>
#include <unordered_map>
#include <algorithm>

class Solution {
public:
    int lengthOfLongestSubstring(std::string s) {
        // Optimal Sliding Window with Hash Map - O(N) Time
        std::unordered_map<char, int> lastSeen;
        int maxLength = 0;
        int left = 0;

        for (int right = 0; right < s.length(); ++right) {
            char ch = s[right];
            if (lastSeen.find(ch) != lastSeen.end() && lastSeen[ch] >= left) {
                left = lastSeen[ch] + 1;
            }
            lastSeen[ch] = right;
            maxLength = std::max(maxLength, right - left + 1);
        }
        return maxLength;
    }
};
`,
      java: `import java.util.*;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Optimal Sliding Window with Map - O(N) Time
        Map<Character, Integer> lastSeen = new HashMap<>();
        int maxLength = 0;
        int left = 0;

        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            if (lastSeen.containsKey(ch) && lastSeen.get(ch) >= left) {
                left = lastSeen.get(ch) + 1;
            }
            lastSeen.put(ch, right);
            maxLength = Math.max(maxLength, right - left + 1);
        }
        return maxLength;
    }
}
`,
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
var lengthOfLongestSubstring = function(s) {
    // Optimal Sliding Window with Map - O(N) Time
    const lastSeen = new Map();
    let maxLen = 0;
    let left = 0;

    for (let right = 0; right < s.length; right++) {
        const char = s[right];
        if (lastSeen.has(char) && lastSeen.get(char) >= left) {
            left = lastSeen.get(char) + 1;
        }
        lastSeen.set(char, right);
        maxLen = Math.max(maxLen, right - left + 1);
    }

    return maxLen;
};
`,
    },
    sampleTestCases: [
      {
        id: '1',
        label: 'Case 1',
        input: 's = "abcabcbb"',
        expectedOutput: '3',
        explanation: 'The substring "abc" has length 3.',
      },
      {
        id: '2',
        label: 'Case 2',
        input: 's = "bbbbb"',
        expectedOutput: '1',
        explanation: 'The substring "b" has length 1.',
      },
      {
        id: '3',
        label: 'Case 3',
        input: 's = "pwwkew"',
        expectedOutput: '3',
        explanation: 'The substring "wke" has length 3.',
      },
    ],
    totalHiddenTestCases: 20,
  },
  {
    id: 2,
    title: '2. Course Schedule II - Order of Dependencies',
    difficulty: 'Medium',
    category: 'Graphs & Topological Sort',
    company: 'Google',
    description: `There are a total of \`numCourses\` courses you have to take, labeled from \`0\` to \`numCourses - 1\`. You are given an array \`prerequisites\` where \`prerequisites[i] = [a_i, b_i]\` indicates that you **must** take course \`b_i\` first if you want to take course \`a_i\`.

Return the ordering of courses you should take to finish all courses. If there are many valid answers, return **any** of them. If it is impossible to finish all courses (due to a cycle), return an **empty array**.`,
    examples: [
      {
        input: 'numCourses = 2, prerequisites = [[1,0]]',
        output: '[0,1]',
        explanation: 'There are 2 courses to take. To take course 1 you should have finished course 0. So the correct course order is [0,1].',
      },
      {
        input: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]',
        output: '[0,1,2,3]',
        explanation: 'There are a total of 4 courses. Both [0,1,2,3] and [0,2,1,3] are valid orders.',
      },
      {
        input: 'numCourses = 1, prerequisites = []',
        output: '[0]',
        explanation: 'Single course with no prerequisites.',
      },
    ],
    constraints: [
      '1 <= numCourses <= 2000',
      '0 <= prerequisites.length <= numCourses * (numCourses - 1)',
      'prerequisites[i].length == 2',
      'All prerequisite pairs are unique.',
    ],
    starterCode: {
      python: `from collections import deque, defaultdict

class Solution:
    def findOrder(self, numCourses: int, prerequisites: list[list[int]]) -> list[int]:
        # Kahn's Algorithm (Topological Sort BFS) - O(V + E)
        adj = defaultdict(list)
        in_degree = [0] * numCourses

        for dest, src in prerequisites:
            adj[src].append(dest)
            in_degree[dest] += 1

        queue = deque([i for i in range(numCourses) if in_degree[i] == 0])
        order = []

        while queue:
            node = queue.popleft()
            order.append(node)
            for neighbor in adj[node]:
                in_degree[neighbor] -= 1
                if in_degree[neighbor] == 0:
                    queue.append(neighbor)

        return order if len(order) == numCourses else []
`,
      cpp: `#include <vector>
#include <queue>

class Solution {
public:
    std::vector<int> findOrder(int numCourses, std::vector<std::vector<int>>& prerequisites) {
        std::vector<std::vector<int>> adj(numCourses);
        std::vector<int> inDegree(numCourses, 0);

        for (const auto& edge : prerequisites) {
            adj[edge[1]].push_back(edge[0]);
            inDegree[edge[0]]++;
        }

        std::queue<int> q;
        for (int i = 0; i < numCourses; ++i) {
            if (inDegree[i] == 0) q.push(i);
        }

        std::vector<int> order;
        while (!q.empty()) {
            int node = q.front();
            q.pop();
            order.push_back(node);

            for (int neighbor : adj[node]) {
                if (--inDegree[neighbor] == 0) {
                    q.push(neighbor);
                }
            }
        }
        return (order.size() == numCourses) ? order : std::vector<int>();
    }
};
`,
      java: `import java.util.*;

class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        int[] inDegree = new int[numCourses];

        for (int[] edge : prerequisites) {
            adj.get(edge[1]).add(edge[0]);
            inDegree[edge[0]]++;
        }

        Queue<Integer> queue = new LinkedList<>();
        for (int i = 0; i < numCourses; i++) {
            if (inDegree[i] == 0) queue.add(i);
        }

        int[] order = new int[numCourses];
        int index = 0;
        while (!queue.isEmpty()) {
            int node = queue.poll();
            order[index++] = node;
            for (int neighbor : adj.get(node)) {
                if (--inDegree[neighbor] == 0) {
                    queue.add(neighbor);
                }
            }
        }
        return (index == numCourses) ? order : new int[0];
    }
}
`,
      javascript: `/**
 * @param {number} numCourses
 * @param {number[][]} prerequisites
 * @return {number[]}
 */
var findOrder = function(numCourses, prerequisites) {
    const adj = Array.from({ length: numCourses }, () => []);
    const inDegree = new Array(numCourses).fill(0);

    for (const [dest, src] of prerequisites) {
        adj[src].push(dest);
        inDegree[dest]++;
    }

    const queue = [];
    for (let i = 0; i < numCourses; i++) {
        if (inDegree[i] === 0) queue.push(i);
    }

    const order = [];
    while (queue.length > 0) {
        const node = queue.shift();
        order.push(node);

        for (const neighbor of adj[node]) {
            inDegree[neighbor]--;
            if (inDegree[neighbor] === 0) {
                queue.push(neighbor);
            }
        }
    }

    return order.length === numCourses ? order : [];
};
`,
    },
    sampleTestCases: [
      {
        id: '1',
        label: 'Case 1',
        input: 'numCourses = 2, prerequisites = [[1,0]]',
        expectedOutput: '[0,1]',
        explanation: 'Course 0 must be taken before course 1.',
      },
      {
        id: '2',
        label: 'Case 2',
        input: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]',
        expectedOutput: '[0,1,2,3]',
        explanation: 'Topological order preserves dependencies.',
      },
      {
        id: '3',
        label: 'Case 3',
        input: 'numCourses = 1, prerequisites = []',
        expectedOutput: '[0]',
        explanation: 'Independent single course.',
      },
    ],
    totalHiddenTestCases: 20,
  },
  {
    id: 3,
    title: '3. Trapping Rain Water - Maximum Volumetric Capacity',
    difficulty: 'Hard',
    category: 'Two Pointers & Dynamic Programming',
    company: 'Google',
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.

Design an algorithm that runs in $O(N)$ time and $O(1)$ additional space.`,
    examples: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        output: '6',
        explanation: 'The above elevation map is represented by array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped.',
      },
      {
        input: 'height = [4,2,0,3,2,5]',
        output: '9',
        explanation: 'Total water trapped across concave valleys is 9 units.',
      },
    ],
    constraints: [
      'n == height.length',
      '1 <= n <= 2 * 10^4',
      '0 <= height[i] <= 10^5',
      'Target Time Complexity: O(n)',
      'Target Space Complexity: O(1)',
    ],
    starterCode: {
      python: `class Solution:
    def trap(self, height: list[int]) -> int:
        # Two-pointer approach - O(N) Time, O(1) Auxiliary Space
        if not height:
            return 0

        left, right = 0, len(height) - 1
        left_max, right_max = height[left], height[right]
        water_trapped = 0

        while left < right:
            if left_max < right_max:
                left += 1
                left_max = max(left_max, height[left])
                water_trapped += max(0, left_max - height[left])
            else:
                right -= 1
                right_max = max(right_max, height[right])
                water_trapped += max(0, right_max - height[right])

        return water_trapped
`,
      cpp: `#include <vector>
#include <algorithm>

class Solution {
public:
    int trap(std::vector<int>& height) {
        if (height.empty()) return 0;
        int left = 0, right = height.size() - 1;
        int leftMax = height[left], rightMax = height[right];
        int waterTrapped = 0;

        while (left < right) {
            if (leftMax < rightMax) {
                left++;
                leftMax = std::max(leftMax, height[left]);
                waterTrapped += std::max(0, leftMax - height[left]);
            } else {
                right--;
                rightMax = std::max(rightMax, height[right]);
                waterTrapped += std::max(0, rightMax - height[right]);
            }
        }
        return waterTrapped;
    }
};
`,
      java: `class Solution {
    public int trap(int[] height) {
        if (height == null || height.length == 0) return 0;
        int left = 0, right = height.length - 1;
        int leftMax = height[left], rightMax = height[right];
        int waterTrapped = 0;

        while (left < right) {
            if (leftMax < rightMax) {
                left++;
                leftMax = Math.max(leftMax, height[left]);
                waterTrapped += Math.max(0, leftMax - height[left]);
            } else {
                right--;
                rightMax = Math.max(rightMax, height[right]);
                waterTrapped += Math.max(0, rightMax - height[right]);
            }
        }
        return waterTrapped;
    }
}
`,
      javascript: `/**
 * @param {number[]} height
 * @return {number}
 */
var trap = function(height) {
    if (!height || height.length === 0) return 0;
    let left = 0, right = height.length - 1;
    let leftMax = height[left], rightMax = height[right];
    let waterTrapped = 0;

    while (left < right) {
        if (leftMax < rightMax) {
            left++;
            leftMax = Math.max(leftMax, height[left]);
            waterTrapped += Math.max(0, leftMax - height[left]);
        } else {
            right--;
            rightMax = Math.max(rightMax, height[right]);
            waterTrapped += Math.max(0, rightMax - height[right]);
        }
    }
    return waterTrapped;
};
`,
    },
    sampleTestCases: [
      {
        id: '1',
        label: 'Case 1',
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        expectedOutput: '6',
        explanation: 'Valleys between bars trap 6 units of water.',
      },
      {
        id: '2',
        label: 'Case 2',
        input: 'height = [4,2,0,3,2,5]',
        expectedOutput: '9',
        explanation: 'Deep central ravine holds 9 units.',
      },
    ],
    totalHiddenTestCases: 20,
  },
];
