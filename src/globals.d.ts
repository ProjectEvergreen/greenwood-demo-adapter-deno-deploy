// alias Signal to avoid name conflicts with the global Signal type
// have to install signal-polyfill first party
import { Signal as SignalInterface } from "signal-polyfill";

declare global {
  const Signal: typeof SignalInterface;
}
