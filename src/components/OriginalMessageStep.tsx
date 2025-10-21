import { EquationGroup } from "./EquationGroup";

interface OriginalMessageStepProps {
  messageValue: bigint;
}

export function OriginalMessageStep({
  messageValue,
}: OriginalMessageStepProps) {
  return (
    <EquationGroup title="Plaintext:" operationType="neutral">
      <p className="test-step">
        m = <span className="value-plaintext">{messageValue.toString()}</span>
      </p>
    </EquationGroup>
  );
}
