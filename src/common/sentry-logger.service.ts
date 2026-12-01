import { ConsoleLogger, Injectable } from "@nestjs/common";
import * as Sentry from "@sentry/nestjs";

/**
 * NestJS logger that mirrors `error` and `warn` messages to Sentry,
 * in addition to printing them via the default {@link ConsoleLogger}.
 *
 * NestJS's built-in `Logger` writes directly to stdout/stderr and bypasses
 * the global `console`, so Sentry's `captureConsoleIntegration` does not
 * pick these messages up. This class closes that gap by explicitly
 * forwarding them through the Sentry SDK.
 *
 * If Sentry has not been initialized the capture calls are no-ops,
 * so this logger is safe to use when Sentry is disabled.
 */
@Injectable()
export class SentryLogger extends ConsoleLogger {
  error(message: any, ...optionalParams: any[]): void {
    super.error(message, ...optionalParams);
    this.captureToSentry("error", message, optionalParams);
  }

  warn(message: any, ...optionalParams: any[]): void {
    super.warn(message, ...optionalParams);
    this.captureToSentry("warning", message, optionalParams);
  }

  private captureToSentry(
    level: "error" | "warning",
    message: any,
    optionalParams: any[],
  ): void {
    // If an Error was passed (as the message or any extra param), capture
    // it as an exception so Sentry shows the proper stack trace.
    // Otherwise just send the message text.
    const error = [message, ...optionalParams].find((p) => p instanceof Error);

    // Collect any object params (including additional Errors) as structured
    // metadata so callers can pass a constant message (for stable Sentry
    // grouping) and still attach per-event details as `extra` data.
    // Exclude only the Error we hand to `captureException` to avoid
    // duplicating it.
    const extras = optionalParams.filter(
      (p) => p && typeof p === "object" && p !== error,
    );
    const captureContext =
      extras.length > 0
        ? {
            level,
            extra: { details: extras.length === 1 ? extras[0] : extras },
          }
        : { level };

    if (error) {
      Sentry.captureException(error, captureContext);
    } else {
      const text = String(message);
      Sentry.withScope((scope) => {
        scope.addEventProcessor(moveSyntheticStackToThread);
        // The message is constant (variable parts go to `extra`), so group by
        // it — not by the call stack, which the SDK would otherwise use.
        Sentry.captureMessage(text, { ...captureContext, fingerprint: [text] });
      });
    }
  }
}

/**
 * The SDK attaches the call stack to a message event as a synthetic
 * exception, and Sentry titles such an event by its top in-app frame
 * (`SentryLogger.captureToSentry`) instead of by the message.
 * Attaching the stack to the event's thread instead keeps it visible
 * while the message stays the title.
 */
function moveSyntheticStackToThread(event: Sentry.Event): Sentry.Event {
  const [synthetic] = event.exception?.values ?? [];
  if (!synthetic?.mechanism?.synthetic) {
    return event;
  }
  const messageEvent: Sentry.Event = { ...event };
  delete messageEvent.exception;
  if (!synthetic.stacktrace) {
    return messageEvent;
  }
  return {
    ...messageEvent,
    threads: {
      values: [
        { stacktrace: synthetic.stacktrace, crashed: false, current: true },
      ],
    },
  };
}
