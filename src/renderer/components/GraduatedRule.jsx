// The graduated rule.
//
// Each step is a segment with its own fill, so progress reads as a quantity
// of color rather than a change in a hairline mark. Minor graduations sit
// inside the segments so the element reads as an instrument, not a loading
// bar.
//
// It appears on two screens: the opening, at rest, where it states what is
// about to happen, and the results certificate, complete, where it closes the
// same statement. The pipeline screen uses its timeline instead.

const MINOR_PER_SEGMENT = 4;

export function GraduatedRule({ steps, currentIndex, failedIndex }) {
  return (
    <div className="rule" aria-hidden="true" data-current={currentIndex}>
      <div className="rule-track">
        {steps.map(function (step, index) {
          let state = 'pending';
          if (failedIndex === index) {
            state = 'failed';
          } else if (index < currentIndex) {
            state = 'done';
          } else if (index === currentIndex) {
            state = 'now';
          }

          // Minor graduations inside each segment, positioned, not
          // repeated as characters so they stay put when the type scale moves.
          const minors = [];
          for (let minor = 1; minor <= MINOR_PER_SEGMENT; minor += 1) {
            minors.push(
              <span
                key={minor}
                className="rule-minor"
                style={{ left: ((minor / (MINOR_PER_SEGMENT + 1)) * 100) + '%' }}
              />
            );
          }

          return (
            <div
              className={'rule-segment ' + state}
              key={step.name}
              title={step.hint ? (index + 1) + '. ' + step.name + '. ' + step.hint : step.name}
              style={{ animationDelay: (index * 45) + 'ms' }}
            >
              {/* The full step name, numbered, in sentence case. The clipped
                  abbreviations in spaced capitals read as codes. */}
              <span className="rule-label">
                <span className="rule-number value">{index + 1}</span>
                {step.name}
              </span>
              <span className="rule-bar">{minors}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
