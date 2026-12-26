import { Component } from "react";
// One broken part must not blank the whole app. `quiet` hides decoration that fails.
export default class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.quiet) return null;
    return (
      <div className="min-h-screen bg-[#020617] text-white p-10 flex flex-col items-start gap-4">
        <h1 className="text-2xl font-bold">This page stopped working</h1>
        <p className="text-gray-300">Your reports are safe. Reload to carry on.</p>
        <button className="px-5 py-2.5 rounded-xl bg-[#00ff9d] text-black font-bold" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}
