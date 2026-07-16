export default function MedicalTable({ tests = [] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-800/80">
          <tr>
            <th className="px-4 py-3">Test</th>
            <th className="px-4 py-3">Result</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {tests.map((test, index) => (
            <tr key={index} className="border-t border-slate-800">
              <td className="px-4 py-3">{test.name}</td>
              <td className="px-4 py-3">{test.result}</td>
              <td className="px-4 py-3">{test.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
