import './App.css';
import { useEffect, useState } from "react"

function App() {

  const [bookings, setBookings] = useState([]);
  const [page, setPage] = useState(1);
  const [pageBtns, setPageBtns] = useState([]);

  const getBookings = async (page) => {
      
      try {

        const response = await fetch("https://hvamvmt2gf.execute-api.eu-north-1.amazonaws.com/development/getBookings?page=" + page);

        if (response.ok) {
          
          const result = await response.json();
          
          const usersMetadata = result.users?.Responses?.Users;
          const bookingsData = result.results.map((item) => {
            const user = usersMetadata.filter((user) => user.email === item["user_email"]);
            return {
              ...item,
              date: new Date(item.date).toUTCString(),
              user
            }
          });

          setBookings(bookingsData);

          const pageCounter = (result.count / 10).toFixed(1).split(".");
          let counter = 0;
          let array = [];
          
          if (pageCounter[1]) {
            counter = Number(pageCounter[0]) + 1;
          }

          for (let i = 1; i <= counter; i++) {
            array.push(i)
          }

          setPageBtns(array);

          if (array.length > counter) {
            const btns = array.slice(0, counter);
            setPageBtns(btns);
          }

        }
            
        if (!response.ok) {
          throw new Error("Fetching data failed");
        }

      } catch (error) {
        console.error(error);
      }

  };

  useEffect(() => {
    getBookings(page)
  }, [page])

  

  return (
    <div className="App">
      <header className="App-header">
        <h2>Bookings Dashboard</h2>
      </header>
      <div className="separator"></div>
      <div className="container">
        <table>
          <thead>
            <tr>
              <th>Booking Date</th>
              <th>Email</th>
              <th>User First Name</th>
              <th>User Last Name</th>
            </tr>
          </thead>
          <tbody>
              {bookings.map((item) => (
                <tr key={item.id}>
                  <td>{item.date}</td>
                  <td>{item["user_email"]}</td>
                  <td>{item.user[0]["first_name"]}</td>
                  <td>{item.user[0]["last_name"]}</td>
                </tr>
              ))}
            </tbody>
        </table>
      </div>
      <div>
        {pageBtns.map(btn => (
          <button key={btn} onClick={() => getBookings(btn)}>{ btn }</button>
        ))}
      </div>
    </div>
  );
}

export default App;
