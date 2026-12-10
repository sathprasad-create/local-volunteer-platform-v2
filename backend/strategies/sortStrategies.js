class SortStrategy {
  sort(opportunities) {
    throw new Error('sort() must be written in a subclass');
  }
}
class SoonestEventSort extends SortStrategy {
  sort(opportunities) {
    return [...opportunities].sort((a, b) =>
      new Date(a.eventDate) - new Date(b.eventDate)
    );
  }
}

class NewestPostedSort extends SortStrategy {
  sort(opportunities) {
    return [...opportunities].sort((a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  }
}

const strategies = {
  soonest: new SoonestEventSort(),
  newest: new NewestPostedSort()
};

function getSortStrategy(key) {
  return strategies[key] || null;
}

module.exports = {
  SortStrategy,
  SoonestEventSort,
  NewestPostedSort,
  getSortStrategy
};