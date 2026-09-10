import React, { useState } from 'react';
import CodeEditor from '../../components/coding/CodeEditor';
import LanguageSelector from '../../components/coding/LanguageSelector';
import TestCases from '../../components/coding/TestCases';
import Console from '../../components/coding/Console';
import SubmissionResult from '../../components/coding/SubmissionResult';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { Play, Send, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CodingAssessment: React.FC = () => {
  const [lang, setLang] = useState('python');
  const [code, setCode] = useState(`class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        # Hash map lookup O(N)
        seen = {}
        for i, n in enumerate(nums):
            diff = target - n
            if diff in seen:
                return [seen[diff], i]
            seen[n] = i
        return []
`);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      {/* Top Test Banner */}
      <div className="flex items-center justify-between border-b border-[#222228] pb-3">
        <div className="flex items-center gap-3">
          <Badge variant="primary" size="sm">Timed Problem 1 of 2</Badge>
          <h2 className="text-sm font-semibold text-white">1. Two Sum - Constant Memory Optimization</h2>
          <Badge variant="success" size="sm">Easy / Medium</Badge>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSelector selectedLanguage={lang} onLanguageChange={setLang} />
          <Button variant="secondary" size="xs">Run Tests</Button>
          <Button
            variant="primary"
            size="xs"
            leftIcon={<Play className="w-3 h-3" />}
            onClick={() => setHasSubmitted(true)}
          >
            Submit Solution
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Editor & Console */}
        <div className="lg:col-span-2 space-y-4">
          <CodeEditor
            value={code}
            onChange={(val) => setCode(val || '')}
            language={lang}
            height="380px"
          />

          <Console
            logs={[
              '[Sandbox Engine] Compilation clean. 0 syntax warnings.',
              'Sample 1 Output: [0, 1] == Expected [0, 1] (Passed in 18ms)',
              'Sample 2 Output: [1, 2] == Expected [1, 2] (Passed in 14ms)',
            ]}
            runtimeMs={18}
            memoryKb={14400}
          />
        </div>

        {/* Test Cases & Submission Result */}
        <div className="space-y-4">
          {hasSubmitted ? (
            <SubmissionResult
              status="Accepted"
              passedCount={56}
              totalCount={56}
              runtimeMs={28}
              memoryMb={15.4}
              beatsPercent={94.2}
            />
          ) : (
            <Card variant="default" className="p-4 text-xs text-[#8E8EA0] space-y-2">
              <span className="font-semibold text-white">Assessment Guidelines</span>
              <p>Solve with optimal time and space complexity. Edge cases include negative numbers and large integer inputs.</p>
            </Card>
          )}

          <TestCases
            testCases={[
              { id: '1', label: 'Case 1', input: 'nums = [2,7,11,15], target = 9', expectedOutput: '[0,1]', actualOutput: '[0,1]', passed: true },
              { id: '2', label: 'Case 2', input: 'nums = [3,2,4], target = 6', expectedOutput: '[1,2]', actualOutput: '[1,2]', passed: true },
              { id: '3', label: 'Case 3', input: 'nums = [3,3], target = 6', expectedOutput: '[0,1]', actualOutput: '[0,1]', passed: true },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default CodingAssessment;
