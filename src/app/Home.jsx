import HomePost from "../components/home/HomePost";
import StoriesList from "../components/home/StoriesList";

function Home() {
  return (
    <div className="bg-gray-100 pt-4 min-h-screen">
      <section className="flex justify-center px-4">
        <div className="w-full max-w-6xl ">
          <StoriesList />
          <HomePost />
        </div>
      </section>
    </div>
  );
}

export default Home;

