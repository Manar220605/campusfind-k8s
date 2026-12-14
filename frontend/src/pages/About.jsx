const TECHNOLOGIES = [
  { layer: 'Frontend', tech: 'React.js with Vite and React Router' },
  { layer: 'Backend', tech: 'Node.js with Express.js (REST API)' },
  { layer: 'Database', tech: 'MySQL' },
  { layer: 'Styling', tech: 'Plain CSS (responsive layout)' },
  { layer: 'Communication', tech: 'HTTP requests / JSON via a Vite proxy' },
];

export default function About() {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>About CampusFind</h1>
          <p className="page-subtitle">Campus Lost &amp; Found Management System</p>
        </div>
      </div>

      <section className="panel prose">
        <h2>What is CampusFind?</h2>
        <p>
          CampusFind is a simple web application that helps university students recover lost belongings. Students can
          report something they lost, publish details of something they found, and browse everything that has been
          reported on campus.
        </p>

        <h2>Purpose</h2>
        <ul>
          <li>Give the campus community one central place for lost and found items.</li>
          <li>Make it quick to report an item and leave contact details.</li>
          <li>Track whether an item is still active or has been resolved (returned to its owner).</li>
          <li>Demonstrate a complete frontend, backend and database application for the AIDE 501 DevOps course.</li>
        </ul>

        <h2>Technologies used</h2>
        <div className="table-wrap">
          <table className="tech-table">
            <thead>
              <tr>
                <th>Layer</th>
                <th>Technology</th>
              </tr>
            </thead>
            <tbody>
              {TECHNOLOGIES.map((row) => (
                <tr key={row.layer}>
                  <td>{row.layer}</td>
                  <td>{row.tech}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
