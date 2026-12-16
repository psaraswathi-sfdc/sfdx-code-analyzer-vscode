import {buildContext} from "../../../src/lib/agentforce/flow-author-fix-action";
import {CodeAnalyzerDiagnostic} from "../../../src/lib/diagnostics";
import {createSampleViolation} from "../../test-utils";

describe('Flow Author Fix context', () => {
    it('preserves the guidance for each occurrence and includes messages without guidance', () => {
        const file = '/project/Sample.flow-meta.xml';
        const finding = (comment: string, message: string, llmFixGuidance?: string): CodeAnalyzerDiagnostic =>
            CodeAnalyzerDiagnostic.create({
                ...createSampleViolation({file, comment, startLine: 1, startColumn: 1}, 'MISSING_FAULT_PATH', 'flow-analyzer'),
                message,
                metadata: llmFixGuidance ? {llmFixGuidance} : undefined
            }, 1);

        const context = buildContext('Sample.flow-meta.xml', file, [
            finding('FirstAction', 'First message', 'Add a fault connector to FirstAction.'),
            finding('SecondAction', 'Second message', 'Add a fault connector to SecondAction.'),
            finding('ThirdAction', 'Third message')
        ]);

        const blocks = context.split('- rule: MISSING_FAULT_PATH').slice(1);
        expect(blocks[0]).toContain('llmFixGuidance: "Add a fault connector to FirstAction."');
        expect(blocks[1]).toContain('llmFixGuidance: "Add a fault connector to SecondAction."');
        expect(blocks[2]).toContain('message: "Third message"');
        expect(blocks[2]).not.toContain('llmFixGuidance');
    });
});
